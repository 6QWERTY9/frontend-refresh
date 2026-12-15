const ARROW_ICON_SVG = `<svg class="icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>`
/** @type {import('./types.js').CreateAccordion} */
export const createAccordion = (container, config) => {
    /* Validate container & extract config */
    if (!container) return;

    const {
        items=[],
        defaultOpenIds=[],
        allowMultiple = false,
        onChange=null
    } = config || {};

    if (items.length === 0) return;

    /* Resolve initial open items */
    const openIds = new Set();

    for (const id of defaultOpenIds) {
        const item = items.find((item) => item.id === id && !item.disabled);

        if (item) {
            openIds.add(item.id);

            if (!allowMultiple) {
                break
            }
        }
    }

    /* Create DOM markup */
    container.innerHTML = '';

    const rootEl = document.createElement('div');
    rootEl.classList.add('accordion');

    const itemElements = [];
    const itemFragment = document.createDocumentFragment();

    items.forEach((item) => {
        const itemEl = document.createElement('div');
        itemEl.classList.add('accordion_item');
        itemEl.dataset.id = item.id;
        itemEl.classList.toggle('is_disabled', Boolean(item.disabled));


        const triggerEl = document.createElement('button');
        triggerEl.classList.add('accordion_trigger');
        triggerEl.type = 'button';
        triggerEl.setAttribute('aria-expanded', 'false');
        triggerEl.disabled = item.disabled ?? false;

        const triggerTitleEl = document.createElement('span');
        triggerTitleEl.classList.add('accordion_title');
        triggerTitleEl.textContent = item.title;
        const triggerArrowEl = document.createElement('span');
        triggerArrowEl.classList.add('accordion_arrow');
        triggerArrowEl.setAttribute('aria-hidden', 'true');
        triggerArrowEl.innerHTML = ARROW_ICON_SVG;

        triggerEl.append(triggerTitleEl, triggerArrowEl);


        const panelEl = document.createElement('div');
        panelEl.classList.add('accordion_panel');

        const contentEl = document.createElement('div');
        contentEl.classList.add('accordion_content');
        const contentItemEl = document.createElement('p');
        contentItemEl.textContent = item.content;

        contentEl.append(contentItemEl);
        panelEl.append(contentEl);

        itemEl.append(triggerEl, panelEl);

        itemFragment.append(itemEl);
        itemElements.push(itemEl)
    });

    rootEl.append(itemFragment);
    container.append(rootEl);

    /* Sync UI state with openIds */
    const render = () => {
        items.forEach((item, index) => {
            const isOpen = openIds.has(item.id);

            const itemEl = itemElements[index];
            itemEl.classList.toggle('is_open', isOpen);
            
            const triggerEl = itemEl.querySelector('.accordion_trigger');
            triggerEl.setAttribute('aria-expanded', String(isOpen));
        })
    }

    /* Handle item toggle */
    const toggleItem = (id) => {
        const targetItem = items.find((item) => item.id === id);

        if (!targetItem || targetItem.disabled) return;

        if (openIds.has(targetItem.id)) {
            openIds.delete(targetItem.id);
        } else {
            if (!allowMultiple) {
                openIds.clear();
            }
            openIds.add(targetItem.id)
        }

        render();

        if (typeof onChange === 'function') {
            onChange(items.filter((item) => openIds.has(item.id)))
        }
    }

    /* Bind click & keyboard events */
    rootEl.addEventListener('click', (event) => {
        if (!(event.target instanceof Element)) return;

        const triggerEl = event.target.closest('.accordion_trigger');

        if (!triggerEl || triggerEl.disabled) return;

        const id = triggerEl.closest('.accordion_item')?.dataset.id;

        if (id) toggleItem(id);
    })

    rootEl.addEventListener('keydown', (event) => { 
        const enabledTriggers = Array.from(rootEl.querySelectorAll('.accordion_trigger:not(:disabled)'));

        if (enabledTriggers.length < 2) return;

        const currentIndex = enabledTriggers.indexOf(document.activeElement);

        if (currentIndex === -1) return;

        let nextIndex = -1;

                if (event.key === 'ArrowDown') {
            event.preventDefault();

            nextIndex = (currentIndex + 1) % enabledTriggers.length;
        }

        if (event.key === 'ArrowUp') {
            event.preventDefault();

            nextIndex = (currentIndex - 1 + enabledTriggers.length) % enabledTriggers.length;
        }

        if (event.key === 'Home') {
            event.preventDefault();

            nextIndex = 0;
        }

        if (event.key === 'End') {
            event.preventDefault();

            nextIndex = enabledTriggers.length - 1;
        }

        if (nextIndex !== -1) {
            const nextTrigger = enabledTriggers[nextIndex];
            nextTrigger.focus();
        }
    });

    render();
}