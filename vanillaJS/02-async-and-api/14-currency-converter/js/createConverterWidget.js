import { createDropdown } from './dropdown.js';
import { initRateChart } from './canvas.js';
import { getCurrencies, getConversionData, getPopularPairs } from './currencyApi.js';

const PERIOD_LABELS = { week: 'за неделю', month: 'за месяц', year: 'за год' };
const PERIODS = [
    { id: 'week', label: 'Неделя' },
    { id: 'month', label: 'Месяц' },
    { id: 'year', label: 'Год' }
];
const RATE_FORMATTER = new Intl.NumberFormat('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const SMALL_RATE_FORMATTER = new Intl.NumberFormat('ru-RU', { minimumFractionDigits: 4, maximumFractionDigits: 4 });
const SWAP_ICON = `<svg class="icon" aria-hidden="true" xmlns="http://w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m16 3 4 4-4 4"/><path d="M20 7H4"/><path d="m8 21-4-4 4-4"/><path d="M4 17h16"/></svg>`;

/** @type {import('./types.js').CreateConverterWidget} */
export const createConverterWidget = async (config) => {
    const {
        container,
        defaultBase = 'USD',
        defaultQuote = 'RUB',
        defaultAmount = 1,
        storageKey = 'currency_converter_pair'
    } = config || {};

    if (!container) return;

    let baseCurrency = defaultBase;
    let quoteCurrency = defaultQuote;
    /** @type {import('./types.js').Periods} */
    let period = 'month';
    let currentRate = 1;
    let requestId = 0;

    /** @type {Map<string, import('./types.js').CurrenciesItem>} */
    const currenciesMap = new Map();

    try {
        const raw = localStorage.getItem(storageKey);

        if (raw) {
            const saved = JSON.parse(raw);

            if (
                typeof saved?.base === 'string' && saved.base.length === 3 &&
                typeof saved?.quote === 'string' && saved.quote.length === 3 &&
                saved.base !== saved.quote
            ) {
                baseCurrency = saved.base;
                quoteCurrency = saved.quote;
            }
        }
    } catch (error) {
        console.error(error);
    }

    /**
     * @param {HTMLElement} targetContainer
     * @param {number} initialAmount
     * @param {import('./types.js').Periods} activePeriod
     */
    const buildWidgetDOM = (targetContainer, initialAmount, activePeriod) => {
        targetContainer.innerHTML = '';

        /**
         * @param {number | string} value
         * @param {string} ariaLabel
         * @param {string} dataRole
         */
        const createCurrencyField = (value, ariaLabel, dataRole) => {
            const fieldEl = document.createElement('div');
            fieldEl.classList.add('currency_field');

            const inputEl = document.createElement('input');
            inputEl.classList.add('currency_field__input');
            inputEl.type = 'number';
            inputEl.value = String(value);
            inputEl.min = '0';
            inputEl.step = 'any';
            inputEl.setAttribute('aria-label', ariaLabel);

            const dropdownWrapperEl = document.createElement('div');
            dropdownWrapperEl.classList.add('currency_field__dropdown');
            dropdownWrapperEl.dataset.role = dataRole;

            fieldEl.append(inputEl, dropdownWrapperEl);

            return { fieldEl, inputEl, dropdownWrapperEl };
        };

        /** @param {import('./types.js').Periods} currentPeriod */
        const createPeriodTabs = (currentPeriod) => {
            const periodTabsEl = document.createElement('div');
            periodTabsEl.classList.add('period_tabs');
            periodTabsEl.setAttribute('role', 'group');
            periodTabsEl.setAttribute('aria-label', 'Период графика');

            const btnsEl = PERIODS.map((item) => {
                const btnEl = document.createElement('button');
                btnEl.classList.add('period_btn');
                btnEl.type = 'button';
                btnEl.dataset.period = item.id;
                btnEl.setAttribute('aria-pressed', String(item.id === currentPeriod));
                btnEl.textContent = item.label;

                return btnEl;
            });

            periodTabsEl.append(...btnsEl);

            return { periodTabsEl, periodBtns: btnsEl };
        };

        const cardEl = document.createElement('article');
        cardEl.classList.add('converter_card');

        const rowEl = document.createElement('div');
        rowEl.classList.add('converter_row');

        const rateSummaryEl = document.createElement('div');
        rateSummaryEl.classList.add('rate_summary');

        const chartWrapEl = document.createElement('div');
        chartWrapEl.classList.add('chart_wrap');

        const pairsListEl = document.createElement('ul');
        pairsListEl.classList.add('pairs_list');

        const fieldFromEl = createCurrencyField(initialAmount, 'Сумма в исходной валюте', 'from-currency');

        const swapEl = document.createElement('button');
        swapEl.classList.add('swap_btn');
        swapEl.type = 'button';
        swapEl.setAttribute('aria-label', 'Поменять валюты местами');
        swapEl.title = 'Поменять валюты местами';
        swapEl.innerHTML = SWAP_ICON;

        const fieldToEl = createCurrencyField('', 'Сумма в целевой валюте', 'to-currency');

        rowEl.append(fieldFromEl.fieldEl, swapEl, fieldToEl.fieldEl);

        const summarySourceEl = document.createElement('span');
        summarySourceEl.classList.add('rate_summary__source');
        summarySourceEl.textContent = 'Загрузка источника...';

        const summaryLineEl = document.createElement('div');
        summaryLineEl.classList.add('rate_summary__line');

        const summaryTextEl = document.createElement('span');
        summaryTextEl.classList.add('rate_summary__text');
        summaryTextEl.textContent = 'Загрузка курса...';

        const summaryDeltaEl = document.createElement('span');
        summaryDeltaEl.classList.add('rate_summary__delta');

        summaryLineEl.append(summaryTextEl, summaryDeltaEl);
        rateSummaryEl.append(summarySourceEl, summaryLineEl);

        const { periodTabsEl, periodBtns } = createPeriodTabs(activePeriod);

        const statusEl = document.createElement('span');
        statusEl.classList.add('converter_status');
        statusEl.setAttribute('role', 'status');
        statusEl.setAttribute('aria-live', 'polite');
        statusEl.hidden = true;

        const chartCanvasEl = document.createElement('canvas');
        chartCanvasEl.classList.add('rate_chart__canvas');

        const chartTooltipEl = document.createElement('div');
        chartTooltipEl.classList.add('chart_tooltip');
        chartTooltipEl.hidden = true;

        const chartTooltipRateEl = document.createElement('span');
        chartTooltipRateEl.classList.add('chart_tooltip__rate');
        const chartTooltipDateEl = document.createElement('span');
        chartTooltipDateEl.classList.add('chart_tooltip__date');

        chartTooltipEl.append(chartTooltipRateEl, chartTooltipDateEl);
        chartWrapEl.append(chartCanvasEl, chartTooltipEl);

        cardEl.append(rowEl, rateSummaryEl, periodTabsEl, statusEl, chartWrapEl, pairsListEl);
        targetContainer.append(cardEl);

        return {
            baseInput: fieldFromEl.inputEl,
            baseDropdownEl: fieldFromEl.dropdownWrapperEl,
            quoteInput: fieldToEl.inputEl,
            quoteDropdownEl: fieldToEl.dropdownWrapperEl,
            swapBtn: swapEl,
            sourceEl: summarySourceEl,
            summaryTextEl,
            deltaEl: summaryDeltaEl,
            periodTabsEl,
            periodBtns,
            statusEl,
            canvas: chartCanvasEl,
            tooltipEl: chartTooltipEl,
            tooltipRateEl: chartTooltipRateEl,
            tooltipDateEl: chartTooltipDateEl,
            pairsListEl
        };
    };

    const ui = buildWidgetDOM(container, defaultAmount, period);

    /** @param {number} value */
    const formatRate = (value) => {
        if (!Number.isFinite(value)) return '0,00';

        const formatter = Math.abs(value) < 1 && value !== 0 ? SMALL_RATE_FORMATTER : RATE_FORMATTER;

        return formatter.format(value);
    };

    /** @param {number} value */
    const formatInputNumber = (value) => {
        if (!Number.isFinite(value)) return '';

        const decimals = Math.abs(value) < 1 && value !== 0 ? 4 : 2;

        return String(Number(value.toFixed(decimals)));
    };

    const setStatus = (message = '', state = '') => {
        if (!message) {
            ui.statusEl.hidden = true;
            ui.statusEl.textContent = '';
            delete ui.statusEl.dataset.state;
        } else {
            ui.statusEl.hidden = false;
            ui.statusEl.textContent = message;

            if (state) {
                ui.statusEl.dataset.state = state;
            } else {
                delete ui.statusEl.dataset.state;
            }
        }
    };

    const recalculateFromBase = () => {
        const amount = ui.baseInput.value.trim();
        const numericAmount = Number(amount);

        if (amount === '' || Number.isNaN(numericAmount) || numericAmount < 0 || !Number.isFinite(currentRate)) {
            ui.quoteInput.value = '';
            return;
        }

        ui.quoteInput.value = formatInputNumber(numericAmount * currentRate);
    };

    const recalculateFromQuote = () => {
        const amount = ui.quoteInput.value.trim();
        const numericAmount = Number(amount);

        if (amount === '' || Number.isNaN(numericAmount) || numericAmount < 0 || currentRate <= 0 || !Number.isFinite(currentRate)) {
            ui.baseInput.value = '';
            return;
        }

        ui.baseInput.value = formatInputNumber(numericAmount / currentRate);
    };

    /**
     * @param {string} source
     * @param {import('./types.js').HistoryPoint[]} history
     */
    const renderSummary = (source, history) => {
        const baseMeta = currenciesMap.get(baseCurrency);
        const quoteMeta = currenciesMap.get(quoteCurrency);

        const baseName = baseMeta?.name ?? baseCurrency;
        const quoteGenitive = quoteMeta?.genitive ?? quoteCurrency;
        const quoteSymbol = quoteMeta?.symbol ?? quoteCurrency;

        ui.sourceEl.textContent = source;
        ui.summaryTextEl.textContent = `1 ${baseName} = ${formatRate(currentRate)} ${quoteGenitive}`;

        const firstRate = history[0]?.rate ?? currentRate;
        const diff = currentRate - firstRate;
        const percent = firstRate !== 0 ? (diff / firstRate) * 100 : 0;
        const isUp = diff >= 0;

        ui.deltaEl.dataset.trend = isUp ? 'up' : 'down';

        const arrow = isUp ? '↑' : '↓';
        const formattedDiff = formatRate(Math.abs(diff));
        const formattedPercent = RATE_FORMATTER.format(Math.abs(percent));

        ui.deltaEl.textContent = `${arrow} ${formattedDiff} ${quoteSymbol} · ${formattedPercent}% ${PERIOD_LABELS[period]}`;

        return isUp;
    };

    /** @param {import('./types.js').PopularPairItem[]} [pairs] */
    const renderPopularPairs = (pairs = []) => {
        if (!Array.isArray(pairs)) return;

        ui.pairsListEl.hidden = pairs.length === 0;
        ui.pairsListEl.innerHTML = '';

        const fragment = document.createDocumentFragment();

        pairs.forEach((pair) => {
            const liEl = document.createElement('li');

            const btnEl = document.createElement('button');
            btnEl.classList.add('pair_card');
            btnEl.type = 'button';
            if (pair.quote === quoteCurrency) btnEl.setAttribute('aria-current', 'true');
            btnEl.dataset.quote = pair.quote;

            const pairHeadEl = document.createElement('span');
            pairHeadEl.classList.add('pair_card__head');
            pairHeadEl.textContent = `${pair.base} / ${pair.quote}`;

            const pairValueEl = document.createElement('span');
            pairValueEl.classList.add('pair_card__value');
            pairValueEl.textContent = formatRate(pair.rate);

            btnEl.append(pairHeadEl, pairValueEl);
            liEl.append(btnEl);
            fragment.append(liEl);
        });

        ui.pairsListEl.append(fragment);
    };

    const updateWidget = async () => {
        const currentReq = ++requestId;
        setStatus('Загрузка курса...', 'loading');

        try {
            const [rateData, popularPairs] = await Promise.all([
                getConversionData(baseCurrency, quoteCurrency, period),
                getPopularPairs(baseCurrency)
            ]);

            if (currentReq !== requestId) return;

            setStatus();
            currentRate = rateData.currentRate;
            recalculateFromBase();

            const isUp = renderSummary(rateData.source, rateData.history);
            chart.setData(rateData.history, isUp);
            renderPopularPairs(popularPairs);

            try {
                localStorage.setItem(
                    storageKey,
                    JSON.stringify({ base: baseCurrency, quote: quoteCurrency })
                );
            } catch {
                // Игнорируем ошибку переполнения или блокировки localStorage
            }
        } catch (error) {
            if (currentReq === requestId) {
                setStatus('Не удалось загрузить курс валют. Попробуйте позже.', 'error');
            }
        }
    };

    const chart = initRateChart({
        canvas: ui.canvas,
        tooltipEl: ui.tooltipEl,
        tooltipRateEl: ui.tooltipRateEl,
        tooltipDateEl: ui.tooltipDateEl,
        formatRate
    });

    let currencies = [];

    try {
        currencies = await getCurrencies();
    } catch (error) {
        console.error(error);
        setStatus('Не удалось загрузить список валют. Проверьте подключение к сети.', 'error');
        return;
    }

    currencies.forEach((c) => {
        currenciesMap.set(c.code, c);
    });

    const dropdownOptions = currencies.map((c) => ({
        value: c.code,
        triggerLabel: c.code,
        label: `${c.code} — ${c.name}`,
        avatar: c.avatar
    }));

    /** @type {import('./types.js').DropdownInstance | undefined} */
    let baseDropdown;
    /** @type {import('./types.js').DropdownInstance | undefined} */
    let quoteDropdown;

    const swapCurrencies = () => {
        [baseCurrency, quoteCurrency] = [quoteCurrency, baseCurrency];
        baseDropdown?.setValue(baseCurrency);
        quoteDropdown?.setValue(quoteCurrency);
        updateWidget();
    };

    baseDropdown = createDropdown(ui.baseDropdownEl, {
        options: dropdownOptions,
        defaultValue: baseCurrency,
        onChange: (selected) => {
            const option = Array.isArray(selected) ? selected[0] : selected;
            const newCode = option?.value;

            if (!newCode || newCode === baseCurrency) return;

            if (newCode === quoteCurrency) {
                swapCurrencies();
                return;
            }

            baseCurrency = newCode;
            updateWidget();
        }
    });

    quoteDropdown = createDropdown(ui.quoteDropdownEl, {
        options: dropdownOptions,
        defaultValue: quoteCurrency,
        onChange: (selected) => {
            const option = Array.isArray(selected) ? selected[0] : selected;
            const newCode = option?.value;

            if (!newCode || newCode === quoteCurrency) return;

            if (newCode === baseCurrency) {
                swapCurrencies();
                return;
            }

            quoteCurrency = newCode;
            updateWidget();
        }
    });

    const onBaseInput = () => {
        recalculateFromBase();
    };

    const onQuoteInput = () => {
        recalculateFromQuote();
    };

    const onSwapClick = () => {
        swapCurrencies();
    };

    /** @param {MouseEvent} event */
    const onPeriodClick = (event) => {
        const target = /** @type {HTMLElement} */ (event.target);
        const btn = /** @type {HTMLButtonElement | null} */ (target.closest('[data-period]'));

        if (!btn) return;

        const newPeriod = /** @type {import('./types.js').Periods} */ (btn.dataset.period);
        if (!newPeriod || newPeriod === period) return;

        period = newPeriod;

        ui.periodBtns.forEach((button) => {
            button.setAttribute('aria-pressed', String(button.dataset.period === period));
        });

        updateWidget();
    };

    /** @param {MouseEvent} event */
    const onPairsClick = (event) => {
        const target = /** @type {HTMLElement} */ (event.target);
        const card = /** @type {HTMLButtonElement | null} */ (target.closest('[data-quote]'));

        if (!card) return;

        const newQuote = card.dataset.quote;
        if (!newQuote || newQuote === quoteCurrency) return;

        if (newQuote === baseCurrency) {
            swapCurrencies();
            return;
        }

        quoteCurrency = newQuote;
        quoteDropdown?.setValue(quoteCurrency);
        updateWidget();
    };

    ui.baseInput.addEventListener('input', onBaseInput);
    ui.quoteInput.addEventListener('input', onQuoteInput);
    ui.swapBtn.addEventListener('click', onSwapClick);
    ui.periodTabsEl.addEventListener('click', onPeriodClick);
    ui.pairsListEl.addEventListener('click', onPairsClick);

    await updateWidget();

    return {
        destroy: () => {
            ui.baseInput.removeEventListener('input', onBaseInput);
            ui.quoteInput.removeEventListener('input', onQuoteInput);
            ui.swapBtn.removeEventListener('click', onSwapClick);
            ui.periodTabsEl.removeEventListener('click', onPeriodClick);
            ui.pairsListEl.removeEventListener('click', onPairsClick);

            chart.destroy();
            baseDropdown?.destroy();
            quoteDropdown?.destroy();
            container.innerHTML = '';
        }
    };
};
