/** @typedef {string | { label: string, value: string }} AutocompleteItem */

/**
    * @typedef {Object} AutocompleteConfig
    * @property {HTMLElement} container
    * @property {AutocompleteItem[]} [items=[]]
    * @property {(query: string) => Promise<AutocompleteItem[]>} [onSearch]
    * @property {(item: AutocompleteItem) => void} [onSelect]
    * @property {(() => void) | null} [onClear]
    * @property {string} [placeholder='']
    * @property {number} [debounceDelay=300]
    * @property {number} [minChars=1]
    * @property {string} [emptyText='']
    * @property {string} [loadingText='']
*/

/**
    * @typedef {Object} AutocompleteInstance
    * @property {() => string} getValue
    * @property {(value: string) => void} setValue
    * @property {() => void} clear
    * @property {() => void} destroy
*/

/**
    * @callback  CreateAutocomplete
    * @param {AutocompleteConfig} config
    * @returns {AutocompleteInstance}
*/

/**
    * @callback GetItemLabel
    * @param {AutocompleteItem} item
    * @returns {string}
    */

/**
    *  @typedef {((...args: any[]) => void) & { cancel: () => void }} DebouncedFunction
*/  

/**
    * @callback Debounce
    * @param {(...args: any[]) => void} fn
    * @param {number} [delay=300]
    * @returns {DebouncedFunction}
*/

/**
    * @callback CreateHighlightedFragment
    * @param {string} text
    * @param {string} query
    * @returns {DocumentFragment}
*/

export {}