import {createAccordion} from './accordion.js';
import {createTabs} from './tabs.js';

/** @type {import('./types.js').CreateContentSwitcher} */
export const createContentSwitcher = (container, config) => { 
    if (!container || !config) return;

    switch (config.mode) {
        case 'accordion':
            createAccordion(container, config);
            break;
        default:
            createTabs(container, config)
            break;
    }
}