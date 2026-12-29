import { getItemLabel, debounce, createHighlightedFragment } from './utils.js';

const SEARCH_ICON_SVG = `<svg class="icon" xmlns="http://w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/></svg>`;
const CLOSE_ICON_SVG = `<svg class="icon" aria-hidden="true" xmlns="http://w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`;

let autocompleteCounter = 0;

/** @type {import('./types.js').CreateAutocomplete} */
export const createAutocomplete = (config) => {
    const {
        container,
        items = [],
        onSearch,
        onSelect,
        onClear = null,
        placeholder = 'Поиск...',
        debounceDelay = 300,
        minChars = 1,
        emptyText = 'Ничего не найдено',
        loadingText = 'Загрузка...'
    } = config;

    const listId = autocompleteCounter++;

    const autocompleteEl = document.createElement('div');
    autocompleteEl.classList.add('autocomplete');

    const fieldEl = document.createElement('div');
    fieldEl.classList.add('autocomplete__field');

    const searchEl = document.createElement('span');
    searchEl.classList.add('autocomplete__search_icon');
    searchEl.setAttribute('aria-hidden', 'true');
    searchEl.innerHTML = SEARCH_ICON_SVG;

    const inputEl = document.createElement('input');
    inputEl.type = 'text';
    inputEl.autocomplete = 'off';
    inputEl.classList.add('autocomplete__input');
    inputEl.setAttribute('role', 'combobox');
    inputEl.setAttribute('aria-autocomplete', 'list');
    inputEl.setAttribute('aria-expanded', 'false');
    inputEl.setAttribute('aria-controls', `autocomplete-list-${listId}`);
    inputEl.placeholder = placeholder;

    const closeEl = document.createElement('button');
    closeEl.type = 'button';
    closeEl.classList.add('autocomplete__clear');
    closeEl.setAttribute('aria-label', 'Очистить поиск');
    closeEl.innerHTML = CLOSE_ICON_SVG;

    fieldEl.append(searchEl, inputEl, closeEl);

    const dropdownEl = document.createElement('ul');
    dropdownEl.id = `autocomplete-list-${listId}`;
    dropdownEl.classList.add('autocomplete__dropdown');
    dropdownEl.setAttribute('role', 'listbox');

    autocompleteEl.append(fieldEl, dropdownEl);
    container.append(autocompleteEl);

    let currentItems = [];
    let activeIndex = -1;
    let isOpen = false;
    let lastRequestId = 0;

    const open = () => {
        isOpen = true;
        autocompleteEl.classList.add('is_open');
        inputEl.setAttribute('aria-expanded', 'true');
    };

    const close = () => {
        if (!isOpen) return;
        isOpen = false;
        activeIndex = -1;
        autocompleteEl.classList.remove('is_open');
        inputEl.setAttribute('aria-expanded', 'false');
        inputEl.removeAttribute('aria-activedescendant');
    };

    const updateClearButton = () => {
        closeEl.classList.toggle('is_visible', Boolean(inputEl.value.trim()));
    };

    const renderStatus = (text) => {
        dropdownEl.innerHTML = '';

        const statusEl = document.createElement('li');
        statusEl.classList.add('autocomplete__status');
        statusEl.setAttribute('role', 'status');
        statusEl.textContent = text;
        dropdownEl.append(statusEl);

        inputEl.removeAttribute('aria-activedescendant');
        currentItems = [];
        activeIndex = -1;

        open();
    };

    const renderOptions = (list, query) => {
        if (list.length === 0) {
            renderStatus(emptyText);
            return;
        }

        currentItems = list;
        activeIndex = -1;
        inputEl.removeAttribute('aria-activedescendant');
        dropdownEl.innerHTML = '';

        const fragment = document.createDocumentFragment();

        list.forEach((item, index) => {
            const itemEl = document.createElement('li');
            itemEl.id = `autocomplete-option-${listId}-${index}`;
            itemEl.dataset.index = String(index);
            itemEl.classList.add('autocomplete__option');
            itemEl.setAttribute('role', 'option');
            itemEl.setAttribute('aria-selected', 'false');
            itemEl.append(createHighlightedFragment(getItemLabel(item), query));

            fragment.append(itemEl);
        });

        dropdownEl.append(fragment);
        open();
    };

    const setActiveIndex = (nextIndex) => {
        if (currentItems.length === 0) return;

        const optionEls = dropdownEl.querySelectorAll('.autocomplete__option');

        if (activeIndex >= 0 && optionEls[activeIndex]) {
            optionEls[activeIndex].classList.remove('is_active');
            optionEls[activeIndex].setAttribute('aria-selected', 'false');
        }

        if (nextIndex < 0) {
            activeIndex = currentItems.length - 1;
        } else if (nextIndex >= currentItems.length) {
            activeIndex = 0;
        } else {
            activeIndex = nextIndex;
        }

        const activeEl = optionEls[activeIndex];
        if (activeEl) {
            activeEl.classList.add('is_active');
            activeEl.setAttribute('aria-selected', 'true');
            inputEl.setAttribute('aria-activedescendant', activeEl.id);
            activeEl.scrollIntoView({ block: 'nearest' });
        }
    };

    const selectItem = (index) => {
        const item = currentItems[index];
        if (!item) return;

        debouncedSearch.cancel();
        lastRequestId++;

        inputEl.value = getItemLabel(item);
        updateClearButton();
        close();

        if (typeof onSelect === 'function') {
            onSelect(item);
        }
    };

    const performSearch = async (query) => {
        const trimmed = query.trim();

        if (trimmed.length < minChars) {
            close();
            return;
        }

        const requestId = ++lastRequestId;

        if (typeof onSearch === 'function') {
            renderStatus(loadingText);
            try {
                const results = await onSearch(trimmed);
                if (requestId !== lastRequestId) return;
                renderOptions(results, trimmed);
            } catch (error) {
                if (requestId !== lastRequestId) return;
                renderStatus(emptyText);
            }
        } else {
            const lowerQuery = trimmed.toLowerCase();
            const filtered = items.filter((item) =>
                getItemLabel(item).toLowerCase().includes(lowerQuery)
            );
            renderOptions(filtered, trimmed);
        }
    };

    const debouncedSearch = debounce(performSearch, debounceDelay);

    const handleInput = (event) => {
        const value = event.target.value;
        updateClearButton();

        if (value.trim().length < minChars) {
            debouncedSearch.cancel();
            lastRequestId++;
            close();
            return;
        }

        debouncedSearch(value);
    };

    const handleKeydown = (event) => {
        if (!isOpen && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
            if (inputEl.value.trim().length >= minChars) {
                performSearch(inputEl.value);
            }
            return;
        }

        if (!isOpen) return;

        switch (event.key) {
            case 'ArrowDown':
                event.preventDefault();
                setActiveIndex(activeIndex + 1);
                break;
            case 'ArrowUp':
                event.preventDefault();
                setActiveIndex(activeIndex - 1);
                break;
            case 'Enter':
                if (activeIndex >= 0) {
                    event.preventDefault();
                    selectItem(activeIndex);
                }
                break;
            case 'Escape':
                event.preventDefault();
                close();
                break;
        }
    };

    const handleClear = () => {
        debouncedSearch.cancel();
        lastRequestId++;
        inputEl.value = '';
        updateClearButton();
        close();
        inputEl.focus();

        if (typeof onClear === 'function') {
            onClear();
        }
    };


    const handleDropdownClick = (event) => {
        const optionEl = event.target.closest('.autocomplete__option');
        if (!optionEl) return;

        const index = Number(optionEl.dataset.index);
        selectItem(index);
    };

    const handleOutsideClick = (event) => {
        if (!autocompleteEl.contains(event.target)) {
            close();
        }
    };

    const handleFocus = () => {
        if (inputEl.value.trim().length >= minChars && currentItems.length > 0) {
            open();
        }
    };

    inputEl.addEventListener('input', handleInput);
    inputEl.addEventListener('keydown', handleKeydown);
    inputEl.addEventListener('focus', handleFocus);
    closeEl.addEventListener('click', handleClear);
    dropdownEl.addEventListener('click', handleDropdownClick);
    document.addEventListener('click', handleOutsideClick);

    const destroy = () => {
        debouncedSearch.cancel();
        inputEl.removeEventListener('input', handleInput);
        inputEl.removeEventListener('keydown', handleKeydown);
        inputEl.removeEventListener('focus', handleFocus);
        closeEl.removeEventListener('click', handleClear);
        dropdownEl.removeEventListener('click', handleDropdownClick);
        document.removeEventListener('click', handleOutsideClick);
        autocompleteEl.remove();
    };

    const getValue = () => inputEl.value;
    const setValue = (value) => {
        inputEl.value = value;
        updateClearButton();
    };

    const clear = () => handleClear();

    return { getValue, setValue, clear, destroy, close };
};
