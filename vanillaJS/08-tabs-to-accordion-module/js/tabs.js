
/** @type {import('./types.js').CreateTabs} */
export const createTabs = (container, config) => {
    /* Validate container & extract config */
    if (!container) return;

    const {
        items=[],
        defaultActiveId=null,
        variant='solid',
        onChange=null
    } = config || {};

    if (items.length === 0) return;

    /* Resolve initial active tab */
    const defaultItem = items.find((item) => item.id === defaultActiveId && !item.disabled);
    const firstEnableItem = items.find(item => !item.disabled);
    let activeId = defaultItem?.id ?? firstEnableItem?.id ?? items[0].id;


    /* Create DOM markup */
    container.innerHTML = '';

    const rootEl = document.createElement('div');
    rootEl.classList.add('tabs');
    rootEl.dataset.variant = variant;

    const listEl = document.createElement('div');
    listEl.classList.add('tabs_list');
    listEl.setAttribute('role', 'tablist');

    const panelsEl = document.createElement('div');
    panelsEl.classList.add('tabs_panels');


    const triggerElements = [];
    const panelsElements = [];

    const triggerFragments = document.createDocumentFragment();
    const panelsFragments = document.createDocumentFragment();

    items.forEach(item => {
        const triggerEl = document.createElement('button');
        triggerEl.classList.add('tabs_trigger');
        triggerEl.type = 'button';
        triggerEl.dataset.id = item.id;
        triggerEl.setAttribute('role', 'tab');

        triggerEl.textContent = item.title;

        if (item.disabled) {
            triggerEl.disabled = true;
        }

        const panelEl = document.createElement('div');
        panelEl.classList.add('tabs_panel');
        panelEl.tabIndex = 0;
        panelEl.setAttribute('role', 'tabpanel');

        const panelTitleEl = document.createElement('h3');
        panelTitleEl.textContent = item.title;

        const panelParagraphEl = document.createElement('p');
        panelParagraphEl.textContent = item.content;

        panelEl.append(panelTitleEl, panelParagraphEl);

        triggerFragments.append(triggerEl);
        triggerElements.push(triggerEl);

        panelsFragments.append(panelEl);
        panelsElements.push(panelEl)
    });

    listEl.append(triggerFragments);
    panelsEl.append(panelsFragments);

    rootEl.append(listEl, panelsEl);
    
    container.append(rootEl);

    /* Sync UI state with activeId */
    const render = () => {
        items.forEach((item, index) => {
            const isActive = item.id === activeId;

            const triggerEl = triggerElements[index];
            triggerEl.classList.toggle('is_active', isActive);
            triggerEl.setAttribute('aria-selected', String(isActive));
            triggerEl.tabIndex = isActive ? 0 : -1;

            const panelEl = panelsElements[index];
            panelEl.classList.toggle('is_active', isActive);
            panelEl.hidden = !isActive
        })
    }

    /* Handle tab selection */
    const selectTab = (id) => {
        const targetItem = items.find(item => item.id === id);

        if (!targetItem || targetItem.id === activeId || targetItem.disabled) return;
        activeId = targetItem.id;

        render();

        if (typeof onChange === 'function') {
            onChange(targetItem);
        }
    }

    /* Bind click & keyboard events */ 
    listEl.addEventListener('click', (event) => {
        if (!(event.target instanceof Element)) return;

        const triggerEl = event.target.closest('.tabs_trigger');

        if (!triggerEl || triggerEl.disabled) return;

        selectTab(triggerEl.dataset.id);
    });

    listEl.addEventListener('keydown', (event) => {
        const enabledTriggers = triggerElements.filter((btn) => !btn.disabled);
        let nextIndex = -1;
        const currentIndex = enabledTriggers.indexOf(document.activeElement);

        if (currentIndex === -1) return;

        if (event.key === 'ArrowRight') {
            event.preventDefault();

            nextIndex = (currentIndex + 1) % enabledTriggers.length;
        }

        if (event.key === 'ArrowLeft') {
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
            selectTab(nextTrigger.dataset.id);
        }
    });

    render();
}