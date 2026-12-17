export const lockBodyScroll = () => {
    const innerWidth = window.innerWidth;
    const contentWidth = document.documentElement.clientWidth;

    const scrollWidth = innerWidth - contentWidth;

    if (scrollWidth > 0) {
        document.body.style.paddingRight = `${scrollWidth}px`;
    }
    document.body.style.overflow = 'hidden';
}

export const unlockBodyScroll = () => {
    document.body.style.paddingRight = ''
    document.body.style.overflow = ''
}


/** @type {import('./types.js').CreateFocusTrap} */
export const createFocusTrap = (container) => { 
    const FOCUSABLE_SELECTOR = [
        'a[href]',
        'button:not([disabled])',
        'input:not([disabled]):not([type="hidden"])',
        'select:not([disabled])',
        'textarea:not([disabled])',
        '[tabindex]:not([tabindex="-1"])',
        '[contenteditable="true"]',
    ].join(', ');


    let previousActiveElement = null;

    const getFocusableElements = () => {
        return [
            ...container.querySelectorAll(FOCUSABLE_SELECTOR),
        ].filter((el) => el.offsetParent !== null);
    }

    /** @param {KeyboardEvent} event */
    const handleKeyDown = (event) => {
        if (event.key !== 'Tab') return;

        const focusableElements = getFocusableElements();

        if (focusableElements.length === 0) {
            event.preventDefault();
            return;
        }

        const firstEl = focusableElements[0];
        const lastEl = focusableElements[focusableElements.length - 1];
        const activeEl = document.activeElement;
        

        if (!container.contains(activeEl)) {
            event.preventDefault();
            firstEl.focus();
        } else if (event.shiftKey && activeEl === firstEl) {
            event.preventDefault();
            lastEl.focus();
        } else if (!event.shiftKey && activeEl === lastEl) {
            event.preventDefault();
            firstEl.focus();
        }
    };

    const activate = () => {
        previousActiveElement = document.activeElement;
        const focusableElements = getFocusableElements();
        
        document.addEventListener('keydown', handleKeyDown);

        if (focusableElements.length > 0) {
            focusableElements[0].focus();
        } else {
            container.setAttribute('tabindex', '-1');
            container.focus();
        }
    }

    const deactivate = () => {
        document.removeEventListener('keydown', handleKeyDown);
        previousActiveElement?.focus?.();
    }

    return {activate, deactivate}
}