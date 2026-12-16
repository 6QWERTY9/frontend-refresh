import { createPausableTimer } from './timer.js';

// ==========================================================================
// 1. CONSTANTS & ASSETS
// ==========================================================================

const ICONS_MAP = {
    'success': `<svg xmlns="http://w3.org" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m16 9-5.5 5.5L8 12"/></svg>`,
    'info': `<svg xmlns="http://w3.org" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>`,
    'warning': `<svg xmlns="http://w3.org" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>`,
    'error': `<svg xmlns="http://w3.org" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/></svg>`
};

const CLOSE_ICON_SVG = `<svg class="icon" aria-hidden="true" xmlns="http://w3.org" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`;

// Must match --toast-transition-smooth duration in CSS
const LEAVE_ANIMATION_MS = 250;

// ==========================================================================
// 2. TOASTER FACTORY
// ==========================================================================

/**
 * Initializes a toaster manager instance and mounts its container to the DOM
 * @type {import('./types.js').CreateToaster}
 */
export const createToaster = (config) => {
    const {
        position = 'top-right',
        maxToasts = 4,
        duration = 4000,
        variant = 'dark'
    } = config || {};

    // Create and mount root stack container
    const containerEl = document.createElement('div');
    containerEl.classList.add('toast_container');
    containerEl.dataset.position = position;
    document.body.append(containerEl);

    /** @type {Map<string, import('./types.js').ActiveToast>} */
    const activeToasts = new Map();
    let counter = 0;

    // ==========================================================================
    // 3. DISMISSAL & CLEANUP
    // ==========================================================================

    /**
     * Smoothly animates out and removes a specific toast by ID
     * @param {string} id
     */
    const dismiss = (id) => {
        const toastData = activeToasts.get(id);

        // Guard against missing entries or duplicate close calls
        if (!toastData || toastData.isClosing) return;

        toastData.isClosing = true;
        toastData.timer?.clear();
        toastData.el.classList.add('is_leaving');

        setTimeout(() => {
            toastData.el.remove();
            activeToasts.delete(id);
        }, LEAVE_ANIMATION_MS);
    };

    /**
     * Dismisses all currently active toasts
     */
    const clearAll = () => {
        for (let id of activeToasts.keys()) {
            dismiss(id);
        }
    };

    // ==========================================================================
    // 4. CREATION & RENDERING
    // ==========================================================================

    /**
     * Builds, renders, and tracks a new toast notification
     * @param {import('./types.js').ToastOptions} options
     * @returns {string} Unique ID of the created toast
     */
    const show = (options) => {
        const {
            message,
            title = '',
            type = 'neutral',
            variant: itemVariant = variant,
            duration: itemDuration = duration,
            closable = true,
            actions = []
        } = options;

        if (!message) return '';

        // Enforce maxToasts limit by evicting the oldest non-closing toasts
        const visibleId = [];
        for (let [id, data] of activeToasts) {
            if (!data.isClosing) {
                visibleId.push(id);
            }
        }

        while (visibleId.length >= maxToasts) {
            const oldestId = visibleId.shift();
            dismiss(oldestId);
        }

        const id = `toast-${++counter}`;

        // Configure root toast element & ARIA accessibility attributes
        const toastEl = document.createElement('div');
        toastEl.classList.add('toast');
        toastEl.dataset.type = type;
        toastEl.dataset.variant = itemVariant;
        toastEl.setAttribute('aria-atomic', 'true');

        if (type === 'error') {
            toastEl.setAttribute('role', 'alert');
            toastEl.setAttribute('aria-live', 'assertive');
        } else {
            toastEl.setAttribute('role', 'status');
            toastEl.setAttribute('aria-live', 'polite');
        }

        const fragment = document.createDocumentFragment();

        // Status icon (skipped for 'neutral' type)
        const svg = ICONS_MAP[type];
        if (svg) {
            const toastIconEl = document.createElement('span');
            toastIconEl.classList.add('toast_icon');
            toastIconEl.setAttribute('aria-hidden', 'true');
            toastIconEl.innerHTML = svg;
            fragment.append(toastIconEl);
        }

        // Text content container (optional title + main message)
        const toastBodyEl = document.createElement('div');
        toastBodyEl.classList.add('toast_body');

        if (title !== '') {
            const toastTitle = document.createElement('h3');
            toastTitle.classList.add('toast_title');
            toastTitle.textContent = title;

            toastBodyEl.append(toastTitle);
        }

        const toastMessageEl = document.createElement('span');
        toastMessageEl.classList.add('toast_message');
        toastMessageEl.textContent = message;

        toastBodyEl.append(toastMessageEl);
        fragment.append(toastBodyEl);

        // Optional interactive action buttons
        if (actions.length > 0) {
            const toastActionEl = document.createElement('div');
            toastActionEl.classList.add('toast_actions');

            actions.forEach(action => {
                const toastActionBtnEl = document.createElement('button');
                toastActionBtnEl.type = 'button';
                toastActionBtnEl.classList.add('toast_action_btn');
                toastActionBtnEl.textContent = action.label;
                toastActionBtnEl.addEventListener('click', () => {
                    action.onClick?.();
                    dismiss(id);
                });

                toastActionEl.append(toastActionBtnEl);
            });
            fragment.append(toastActionEl);
        }

        // Optional close button
        if (closable) {
            const toastCloseBtnEl = document.createElement('button');
            toastCloseBtnEl.type = 'button';
            toastCloseBtnEl.classList.add('toast_close');
            toastCloseBtnEl.setAttribute('aria-label', 'Закрыть уведомление');
            toastCloseBtnEl.innerHTML = CLOSE_ICON_SVG;
            toastCloseBtnEl.addEventListener('click', () => dismiss(id));

            fragment.append(toastCloseBtnEl);
        }

        // Progress bar & auto-dismiss timer setup
        if (itemDuration > 0) {
            const toastProgressEl = document.createElement('div');
            toastProgressEl.classList.add('toast_progress');
            toastProgressEl.setAttribute('aria-hidden', 'true');
            toastProgressEl.style.setProperty('--toast-duration', `${itemDuration}ms`);

            fragment.append(toastProgressEl);
        }

        toastEl.append(fragment);

        let timer = null;

        if (itemDuration > 0) {
            timer = createPausableTimer(() => dismiss(id), itemDuration);

            // Sync JS timer pause/resume with CSS progress bar hover state
            toastEl.addEventListener('mouseenter', timer.pause);
            toastEl.addEventListener('mouseleave', timer.resume);
        }

        // Register active toast and mount to container
        activeToasts.set(id, { el: toastEl, timer, isClosing: false });
        containerEl.append(toastEl);

        return id;
    };

    // ==========================================================================
    // 5. SHORTHAND METHODS & PUBLIC API
    // ==========================================================================

    const success = (message, opts = {}) => {
        return show({ ...opts, message, type: 'success' });
    };

    const info = (message, opts = {}) => {
        return show({ ...opts, message, type: 'info' });
    };

    const warning = (message, opts = {}) => {
        return show({ ...opts, message, type: 'warning' });
    };

    const error = (message, opts = {}) => {
        return show({ ...opts, message, type: 'error' });
    };

    return { show, success, info, warning, error, dismiss, clearAll };
};
