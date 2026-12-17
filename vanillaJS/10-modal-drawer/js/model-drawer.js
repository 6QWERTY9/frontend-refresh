import {createFocusTrap, lockBodyScroll, unlockBodyScroll} from './focus-trap.js';

const CLOSE_ICON_SVG = `<svg class="icon" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`;
const TRANSITION_MS = 250;
let modalCounter = 0;

/** @type  {import('./types.js').CreateModalDrawer}*/
export const createModalDrawer = (config) => { 
    const {
        title = null,
        content = '',
        variant = 'modal',
        position = 'right',
        actions = [],
        closable = true,
        closeOnBackdrop = true,
        closeOnEsc = true,
        onClose,
        onOpen,
    } = config || {};

    

    const overlayEl = document.createElement('div');
    overlayEl.classList.add('modal__overlay');

    const dialogEl = document.createElement('div');
    dialogEl.classList.add('modal__dialog')
    dialogEl.dataset.variant = variant;
    if (variant === 'drawer') {
        dialogEl.dataset.position = position;
    }
    dialogEl.setAttribute('aria-modal', 'true');
    dialogEl.setAttribute('role', 'dialog');

    overlayEl.append(dialogEl);


    const fragment = document.createDocumentFragment();
    let closeBtn = null;

    if (title !== null || closable) {
        const headerEl = document.createElement('header');
        headerEl.classList.add('modal__header');

        if (typeof title === 'string') {
            modalCounter++;

            const titleEl = document.createElement('h2');
            titleEl.classList.add('modal__title');
            titleEl.id = `modal-title-${modalCounter}`;
            dialogEl.setAttribute('aria-labelledby', `modal-title-${modalCounter}`);

            titleEl.textContent = title;

            headerEl.append(titleEl);
        } else if (title instanceof Node) {
            headerEl.append(title);
        }

        if (closable) {
            closeBtn = document.createElement('button');
            closeBtn.type = 'button';
            closeBtn.classList.add('modal__close');
            closeBtn.setAttribute('aria-label', 'Закрыть окно');

            closeBtn.innerHTML = CLOSE_ICON_SVG;
            
            headerEl.append(closeBtn);
        }

        fragment.append(headerEl)
    }

    const bodyEl = document.createElement('div');
    bodyEl.classList.add('modal__body');

    if (typeof content === 'string') {
        const contentEl = document.createElement('p');
        contentEl.textContent = content;
        bodyEl.append(contentEl);
    } else if (content instanceof Node) {
        bodyEl.append(content);
    }

    fragment.append(bodyEl);


    if (actions.length > 0) {
        const footerEl = document.createElement('footer');
        footerEl.classList.add('modal__footer');

        actions.forEach((action) => {
            const btnEl = document.createElement('button');
            btnEl.type = 'button';
            btnEl.classList.add('modal__action_btn');
            btnEl.classList.toggle('modal__action_btn--primary', action.variant !== 'secondary');

            btnEl.textContent = action.label;
            btnEl.addEventListener('click', () => action.onClick?.());

            footerEl.append(btnEl);
        });
        fragment.append(footerEl);
    };

    dialogEl.append(fragment);
    document.body.append(overlayEl);

    const focusTrap = createFocusTrap(dialogEl);

    let isOpened = false;
    let isTransitioning = false;
    let isMouseDownOnOverlay = false;

    /** @param {KeyboardEvent} event */
    const handleKeyDown = (event) => {
        if (event.key === 'Escape') {
            close();
        }
    }
    const open = () => {
        if (isOpened || isTransitioning) return;
        
        isOpened = true;
        lockBodyScroll();

        requestAnimationFrame(() => {
            overlayEl.classList.add('is_open'); 
            focusTrap.activate(); 
        });


        if (closeOnEsc) {
            document.addEventListener('keydown', handleKeyDown);
        }
        onOpen?.();
    }

    const close = () => {
        if (!isOpened || isTransitioning) return;

        isOpened = false;
        isTransitioning = true;

        overlayEl.classList.remove('is_open');

        focusTrap.deactivate();

        document.removeEventListener('keydown', handleKeyDown);

        setTimeout(() => {
            unlockBodyScroll();
            isTransitioning = false;
            onClose?.();
        }, TRANSITION_MS)
    };

    if (closeBtn) {
        closeBtn.addEventListener('click', close)
    }

    if (closeOnBackdrop) {
        overlayEl.addEventListener('mousedown',(event) => {
            isMouseDownOnOverlay = event.target === overlayEl;
        });

        overlayEl.addEventListener('mouseup',(event) => {
            if (isMouseDownOnOverlay && event.target === overlayEl) {
                close();
            }

            isMouseDownOnOverlay = false;
        });
    }

    const toggle = () => {
        if (isOpened) {
            close();
        } else {
            open();
        }
    }

    const isOpen = () => isOpened;

    const destroy = () => {
        if (isOpened) {
            isOpened = false;
            unlockBodyScroll();
            focusTrap.deactivate();
            document.removeEventListener('keydown', handleKeyDown);
        }

        overlayEl.remove();
    }

    return {open, close, isOpen, toggle, destroy}
}