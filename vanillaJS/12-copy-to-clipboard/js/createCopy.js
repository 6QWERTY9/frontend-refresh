import { writeToClipboard } from './utils.js';

// SVG icons for different component states
const COPY_ICON = `<svg class="icon copy" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/></svg>`;
const COPY_ICON_SUCCESS = `<svg class="icon copied" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/></svg>`;
const COPY_ICON_ERROR = `<svg class="icon error" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m14.5 11.5-5 5"/><path d="m9.5 11.5 5 5"/></svg>`;

/** @type {import('./types.js').CreateCopy} */
export const createCopy = (config) => {
    const {
        container,
        text,
        variant = 'text',
        label = 'Скопировать',
        copiedLabel = 'Скопировано',
        resetDelay = 1000,
        onSuccess,
        onError,
    } = config;

    if (!container) throw new Error('Container is required');

    // Internal state
    let currentText = text;
    let timerId = null;

    // Resolve text value whether it's a static string or a getter function
    const resolveText = () => {
        if (typeof currentText === 'function') {
            return currentText();
        }

        return String(currentText ?? '');
    };

    // Clear container before rendering
    container.innerHTML = '';

    // Create root wrapper element
    const rootEl = document.createElement('div');
    rootEl.classList.add('copy_wrapper');
    rootEl.dataset.variant = variant;
    rootEl.dataset.state = 'idle';

    const contentEl = document.createElement('div');
    contentEl.classList.add('copy__content');

    // Reference to the element displaying the copyable content
    let displayEl = null;

    // Render content layout based on the selected variant
    if (variant === 'text') {
        const textEl = document.createElement('span');
        textEl.classList.add('copy__text');
        textEl.textContent = resolveText();
        displayEl = textEl;
        contentEl.append(textEl);
    } else if (variant === 'code') {
        const preEl = document.createElement('pre');
        preEl.classList.add('copy__code_wrapper');

        const codeEl = document.createElement('code');
        codeEl.classList.add('copy__code_text');
        codeEl.textContent = resolveText();

        displayEl = codeEl;
        preEl.append(codeEl);
        contentEl.append(preEl);
    }

    // Create copy action button with state icons
    const btnEl = document.createElement('button');
    btnEl.type = 'button';
    btnEl.classList.add('copy__btn');
    btnEl.setAttribute('aria-label', String(label));
    btnEl.innerHTML = `${COPY_ICON}${COPY_ICON_SUCCESS}${COPY_ICON_ERROR}`;
    contentEl.append(btnEl);

    // Create visually hidden live region for screen reader announcements
    const statusEl = document.createElement('span');
    statusEl.classList.add('copy__status');
    statusEl.setAttribute('role', 'status');
    statusEl.setAttribute('aria-live', 'polite');

    // Mount elements into the DOM
    rootEl.append(contentEl, statusEl);
    container.append(rootEl);

    // Reset UI state and accessibility labels back to idle
    const resetState = () => {
        rootEl.dataset.state = 'idle';
        btnEl.setAttribute('aria-label', String(label));
        statusEl.textContent = '';
    };

    // Copy current text to clipboard and update UI feedback
    const copy = async () => {
        const textToCopy = resolveText();
        if (displayEl) displayEl.textContent = textToCopy;

        const isSuccess = await writeToClipboard(textToCopy);
        clearTimeout(timerId);

        if (isSuccess) {
            rootEl.dataset.state = 'copied';
            btnEl.setAttribute('aria-label', String(copiedLabel));
            statusEl.textContent = String(copiedLabel);
            onSuccess?.(textToCopy);
        } else {
            rootEl.dataset.state = 'error';
            btnEl.setAttribute('aria-label', 'Не удалось скопировать');
            statusEl.textContent = 'Не удалось скопировать';
            onError?.('Не удалось скопировать');
        }

        timerId = setTimeout(resetState, resetDelay);
    };

    // Update source text and refresh displayed content
    const setText = (newText) => {
        currentText = newText;
        if (displayEl) {
            displayEl.textContent = resolveText();
        }
    };

    // Clean up timers, event listeners, and DOM nodes
    const destroy = () => {
        clearTimeout(timerId);
        btnEl.removeEventListener('click', copy);
        rootEl.remove();
    };

    btnEl.addEventListener('click', copy);

    return { copy, setText, destroy };
};
