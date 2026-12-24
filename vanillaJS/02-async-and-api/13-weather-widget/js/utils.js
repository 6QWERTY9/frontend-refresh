/* 1. TIMING UTILITIES */

/** @type {import('./types.js').Debounce} */
export const debounce = (fn, delay = 300) => {
    let timerId = null;

    /** @type {import('./types.js').DebouncedFunction} */
    const debounced = (...args) => {
        if (timerId !== null) {
            clearTimeout(timerId);
        }

        timerId = setTimeout(() => {
            fn(...args);
        }, delay);
    };

    debounced.cancel = () => {
        clearTimeout(timerId);
        timerId = null;
    };

    return debounced;
};

/* 2. AUTOCOMPLETE HELPERS */

/** @type {import('./types.js').GetItemLabel} */
export const getItemLabel = (item) => {
    return typeof item === 'string' ? item : item.label;
};

/** @type {import('./types.js').CreateHighlightedFragment} */
export const createHighlightedFragment = (text, query) => {
    const fragment = document.createDocumentFragment();
    const trimmedQuery = query.trim();

    if (!trimmedQuery) {
        fragment.append(document.createTextNode(text));
        return fragment;
    }

    const matchIndex = text.toLocaleLowerCase().indexOf(trimmedQuery.toLocaleLowerCase());

    if (matchIndex === -1) {
        fragment.append(document.createTextNode(text));
        return fragment;
    }

    const before = text.slice(0, matchIndex);
    const match = text.slice(matchIndex, matchIndex + trimmedQuery.length);
    const after = text.slice(matchIndex + trimmedQuery.length);

    if (before) {
        fragment.append(document.createTextNode(before));
    }

    if (match) {
        const markEl = document.createElement('mark');
        markEl.classList.add('autocomplete__highlight');
        markEl.textContent = match;
        fragment.append(markEl);
    }

    if (after) {
        fragment.append(document.createTextNode(after));
    }

    return fragment;
};
