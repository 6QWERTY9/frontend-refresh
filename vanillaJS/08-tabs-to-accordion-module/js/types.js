/** @typedef {'solid' | 'outline' | 'filled'} Variant */

/**
    * @typedef {Object} ContentItem
    * @property {string} id - уникальный идентификатор вкладки или секции
    * @property {string} title - заголовок на кнопке вкладки или секции аккордеона
    * @property {string} content - текстовое содержимое панели
    * @property {boolean} [disabled] - необязательный флаг блокировки пункта
*/

/**
    * @typedef {Object} TabsConfig
    * @property {ContentItem[]} items - массив вкладок
    * @property {string} [defaultActiveId] - id вкладки, открытой при запуске
    * @property {Variant} [variant] - визуальный стиль капсулы
    * @property {(activeItem: ContentItem) => void} [onChange] - необязательный колбэк при переключении вкладки
*/

/**
    * @typedef {Object} AccordionConfig
    * @property {ContentItem[]} items
    * @property {string[]} [defaultOpenIds] — массив id секций, раскрытых при старте
    * @property {boolean} [allowMultiple] — разрешать ли открывать несколько секций одновременно (по умолчанию false — при открытии новой предыдущая закрывается)
    * @property {(openItems: ContentItem[]) => void} [onChange] 
*/

/**
    * @typedef {Object} SwitcherConfig
    * @property {'tabs' | 'accordion'} mode — выбор режима отображения
    * @property {ContentItem[]} items — общий массив данных
    * @property {string} [defaultActiveId]
    * @property {Variant} [variant] - визуальный стиль капсулы
    * @property {string[]} [defaultOpenIds] — массив id секций, раскрытых при старте
    * @property {boolean} [allowMultiple] — разрешать ли открывать несколько секций одновременно (по умолчанию false — при открытии новой предыдущая закрывается)
    * @property {(selected: ContentItem | ContentItem[]) => void} [onChange] - необязательный колбэк
*/

/**
    * @callback CreateTabs
    * @param {HTMLElement | null} container - HTML контейнер
    * @param {TabsConfig} config - конфиг
    * @returns {void}
*/

/**
    * @callback CreateAccordion
    * @param {HTMLElement | null} container - HTML контейнер
    * @param {AccordionConfig} config - конфиг
    * @returns {void}
*/

/**
    * @callback CreateContentSwitcher
    * @param {HTMLElement | null} container - HTML контейнер
    * @param {SwitcherConfig} config - конфиг
    * @returns {void}
*/

export {}