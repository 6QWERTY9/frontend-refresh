const FRANKFURTER_URL = 'https://api.frankfurter.dev';
const CBR_URL = 'https://www.cbr-xml-daily.ru';

/** @type {Record<string, import('./types.js').CurrencyMetaValue>} */
const CURRENCY_META = {
    USD: { genitive: 'Доллара США', symbol: '$' },
    RUB: { genitive: 'Российского рубля', symbol: '₽' },
    EUR: { genitive: 'Евро', symbol: '€', countryCode: 'eu' },
    CNY: { genitive: 'Китайского юаня', symbol: '¥' },
    GBP: { genitive: 'Фунта стерлингов', symbol: '£', countryCode: 'gb' },
    JPY: { genitive: 'Японской иены', symbol: '¥' },
    KZT: { genitive: 'Казахстанского тенге', symbol: '₸' },
    TRY: { genitive: 'Турецкой лиры', symbol: '₺' },
    CHF: { genitive: 'Швейцарского франка', symbol: '₣' },
    KRW: { genitive: 'Южнокорейской воны', symbol: '₩' },
    BYN: { genitive: 'Белорусского рубля', symbol: 'Br' },
    AED: { genitive: 'Дирхама ОАЭ', symbol: 'AED' }
};

const PRIORITY_MAP = new Map(
    Object.keys(CURRENCY_META).map((code, index) => [code, index])
);

const PERIOD_DAYS = {
    week: 7,
    month: 30,
    year: 365
};

const TARGET_QUOTES = ['RUB', 'EUR', 'USD', 'CNY', 'GBP', 'KZT'];
const FRANKFURTER_FALLBACK_QUOTES = ['EUR', 'USD', 'CNY', 'GBP', 'JPY'];

const SHORT_DATE_FORMATTER = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short' });
const DISPLAY_NAME = new Intl.DisplayNames(['ru'], { type: 'currency' });

/** @type {import('./types.js').CurrenciesItem[] | null} */
let cachedCurrencies = null;

/** @type {import('./types.js').CbrDailyResponse | null} */
let cachedDailyCbr = null;

/** @type {Map<string, import('./types.js').RateHistoryResult>} */
const rateHistoryCache = new Map();

/** @type {import('./types.js').FetchJson} */
const fetchJson = async (url) => {
    const res = await fetch(url);

    if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);

    return res.json();
};

/** @type {import('./types.js').GetPeriodDays} */
const getPeriodDays = (period) => {
    return Object.hasOwn(PERIOD_DAYS, period) ? PERIOD_DAYS[period] : 7;
};

/** @type {import('./types.js').FormatISODate} */
const formatISODate = (date, separator = '-') => {
    const normalizedInput = typeof date === 'string' && date.length === 10 ? `${date}T00:00:00` : date;
    const parsedDate = new Date(normalizedInput);

    if (Number.isNaN(parsedDate.getTime())) throw new Error('Invalid date');

    const year = parsedDate.getFullYear();
    const month = String(parsedDate.getMonth() + 1).padStart(2, '0');
    const day = String(parsedDate.getDate()).padStart(2, '0');

    return `${year}${separator}${month}${separator}${day}`;
};

/** @type {import('./types.js').FormatShortLabel} */
const formatShortLabel = (isoDate) => {
    const replacedSeparator = isoDate.replace(/\//g, '-');
    const normalizedInput = `${replacedSeparator}T00:00:00`;

    const parsedDate = new Date(normalizedInput);

    if (Number.isNaN(parsedDate.getTime())) throw new Error('Invalid date');

    return SHORT_DATE_FORMATTER.format(parsedDate);
};

/** @type {import('./types.js').DownsamplePoints} */
const downsamplePoints = (points, maxCount = 30) => {
    if (points.length <= maxCount || maxCount <= 0) return points;

    const step = Math.ceil(points.length / maxCount);

    return points.filter((_, idx) => idx % step === 0 || idx === points.length - 1);
};

/** @type {import('./types.js').CbrExtractRate} */
const extractRate = (cbrJson, base, quote) => {
    if (base === quote) return 1;

    /** @param {string} code */
    const getRubPerUnit = (code) => {
        if (code === 'RUB') return 1;

        const valute = cbrJson.Valute[code];

        if (!valute) throw new Error(`Currency ${code} not found in CBR data`);

        return valute.Value / valute.Nominal;
    };

    return getRubPerUnit(base) / getRubPerUnit(quote);
};

/** @type {import('./types.js').FetchRateData} */
const fetchFrankfurterData = async (base, quote, period) => {
    if (base === quote) return { source: 'ЕЦБ', currentRate: 1, history: [] };

    const endDate = new Date();
    const toStr = formatISODate(endDate);

    const startDate = new Date(endDate);
    const days = getPeriodDays(period);
    startDate.setDate(startDate.getDate() - days);
    const fromStr = formatISODate(startDate);

    const currentCourseUrl = `${FRANKFURTER_URL}/v2/rate/${base}/${quote}`;
    const historyUrl = `${FRANKFURTER_URL}/v2/rates?base=${base}&quotes=${quote}&from=${fromStr}&to=${toStr}`;

    const [currentData, historyData] = await Promise.all([
        /** @type {Promise<import('./types.js').FrankfurterRateItem>} */ (fetchJson(currentCourseUrl)),
        /** @type {Promise<import('./types.js').FrankfurterRateItem[]>} */ (fetchJson(historyUrl))
    ]);

    const historyArr = [...historyData].sort((a, b) => a.date.localeCompare(b.date));
    const downsampleHistory = downsamplePoints(historyArr).map((item) => ({
        date: item.date,
        label: formatShortLabel(item.date),
        rate: item.rate
    }));

    return {
        source: 'ЕЦБ',
        currentRate: currentData.rate,
        history: downsampleHistory
    };
};

/** @type {import('./types.js').FetchRateData} */
const fetchCbrData = async (base, quote, period) => {
    if (base === quote) return { source: 'ЦБ РФ', currentRate: 1, history: [] };

    const days = getPeriodDays(period);
    const today = new Date();

    /** @type {string[]} */
    const archiveDate = [];

    for (let i = days; i >= 1; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);

        const isoDate = formatISODate(date, '/');
        archiveDate.push(isoDate);
    }

    const downsampleHistory = downsamplePoints(archiveDate, 11);

    const todayCbrUrl = `${CBR_URL}/daily_json.js`;

    /** @type {Promise<import('./types.js').CbrDailyResponse>[]} */
    const historyCbrPromises = downsampleHistory.map(
        (dateStr) => fetchJson(`${CBR_URL}/archive/${dateStr}/daily_json.js`)
    );

    const [todayData, ...archiveData] = await Promise.allSettled([
        /** @type {Promise<import('./types.js').CbrDailyResponse>} */ (fetchJson(todayCbrUrl)),
        ...historyCbrPromises
    ]);

    if (todayData.status === 'rejected') throw new Error('Failed to load current rate from CBR');

    const currentRate = extractRate(todayData.value, base, quote);

    const filteredArchive = archiveData
        .filter((res) => res.status === 'fulfilled')
        .map((res) => {
            const slicedDate = res.value.Date.slice(0, 10);
            return {
                date: slicedDate,
                label: formatShortLabel(slicedDate),
                rate: extractRate(res.value, base, quote)
            };
        });

    const todayStr = todayData.value.Date.slice(0, 10);
    const lastPoint = filteredArchive[filteredArchive.length - 1];

    if (lastPoint?.date !== todayStr) {
        filteredArchive.push({
            date: todayStr,
            label: formatShortLabel(todayStr),
            rate: currentRate
        });
    }

    return {
        source: 'ЦБ РФ',
        currentRate: currentRate,
        history: filteredArchive
    };
};

/** @returns {Promise<import('./types.js').CurrenciesItem[]>} */
export const getCurrencies = async () => {
    if (cachedCurrencies) return cachedCurrencies;

    const frankfurterCurrenciesUrl = `${FRANKFURTER_URL}/v2/currencies`;
    const cbrCurrenciesUrl = `${CBR_URL}/daily_json.js`;

    /** @type {Set<string>} */
    const codesSet = new Set();

    /** @type {Record<string, string>} */
    const apiSymbols = {};

    const [frankfurterData, cbrData] = await Promise.allSettled([
        /** @type {Promise<import('./types.js').FrankfurterDataItem[]>} */ (fetchJson(frankfurterCurrenciesUrl)),
        /** @type {Promise<import('./types.js').CbrDailyResponse>} */ (fetchJson(cbrCurrenciesUrl))
    ]);

    if (frankfurterData.status === 'rejected' && cbrData.status === 'rejected') {
        throw new Error('Failed to load currencies from all sources');
    }

    if (frankfurterData.status === 'fulfilled') {
        frankfurterData.value.forEach((currency) => {
            if (currency.type !== 'currency') return;

            codesSet.add(currency.iso_code);

            if (currency.symbol) {
                apiSymbols[currency.iso_code] = currency.symbol;
            }
        });
    } else {
        console.warn(`Warning: ${frankfurterData.reason}`);
    }

    if (cbrData.status === 'fulfilled') {
        const codes = Object.keys(cbrData.value.Valute);

        codesSet.add('RUB');

        codes.forEach((code) => {
            codesSet.add(code);
        });
    } else {
        console.warn(`Warning: ${cbrData.reason}`);
    }

    /** @type {import('./types.js').CurrenciesItem[]} */
    const currencies = [...codesSet].map((code) => {
        const rawName = DISPLAY_NAME.of(code) ?? code;
        const name = rawName.charAt(0).toUpperCase() + rawName.slice(1);
        const countryCode = CURRENCY_META[code]?.countryCode
            ?? (code.startsWith('X') ? 'un' : code.slice(0, 2).toLowerCase());

        return {
            code: code,
            name: name,
            genitive: CURRENCY_META[code]?.genitive ?? name,
            symbol: CURRENCY_META[code]?.symbol ?? apiSymbols[code] ?? code,
            countryCode: countryCode,
            avatar: `https://flagcdn.com/${countryCode}.svg`
        };
    });

    currencies.sort((a, b) => {
        const prioA = PRIORITY_MAP.get(a.code) ?? Infinity;
        const prioB = PRIORITY_MAP.get(b.code) ?? Infinity;

        if (prioA !== prioB) return prioA - prioB;

        return a.code.localeCompare(b.code);
    });

    cachedCurrencies = currencies;

    return currencies;
};

/** @type {import('./types.js').FetchRateData} */
export const getConversionData = async (base, quote, period) => {
    const cacheKey = `${base}_${quote}_${period}`;
    const cached = rateHistoryCache.get(cacheKey);

    if (cached) return cached;

    let result;

    if (base === 'RUB' || quote === 'RUB') {
        result = await fetchCbrData(base, quote, period);
    } else {
        try {
            result = await fetchFrankfurterData(base, quote, period);
        } catch {
            result = await fetchCbrData(base, quote, period);
        }
    }

    rateHistoryCache.set(cacheKey, result);

    return result;
};


/**
    * @param {string} base
    * @returns {Promise<import('./types.js').PopularPairItem[]>}
*/
export const getPopularPairs = async (base) => {
    try {
        if (!cachedDailyCbr) {
            /** @type {import('./types.js').CbrDailyResponse} */
            const dailyCbr = await fetchJson(`${CBR_URL}/daily_json.js`);
            cachedDailyCbr = dailyCbr;
        }

        const isBaseInCbr = base === 'RUB' || Boolean(cachedDailyCbr.Valute[base]);

        if (isBaseInCbr) {
            const targetQuotes = TARGET_QUOTES
                .filter((code) => code !== base)
                .slice(0, 5);

            return targetQuotes.map((quote) => ({
                base,
                quote,
                rate: extractRate(cachedDailyCbr, base, quote)
            }));
        }

        const fallbackQuotes = FRANKFURTER_FALLBACK_QUOTES
            .filter((code) => code !== base)
            .slice(0, 5);

        const quotesParam = fallbackQuotes.join(',');
        const url = `${FRANKFURTER_URL}/v2/rates?base=${base}&quotes=${quotesParam}`;

        /** @type {import('./types.js').FrankfurterRateItem[]} */
        const ratesList = await fetchJson(url);

        return ratesList.map((item) => ({
            base,
            quote: item.quote,
            rate: item.rate
        }));
    } catch (error) {
        console.warn(`Failed to load popular pairs for ${base}:`, error);
        return [];
    }
};
