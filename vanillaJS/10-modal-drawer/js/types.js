/** @typedef {'modal' | 'drawer'} ModalVariant */
/** @typedef {'right' | 'left'} DrawerPosition */

/** 
    * @typedef {Object} ModalAction
    * @property {string} label -
    * @property {'primary' | 'secondary'} [variant='primary'] -
    * @property {() => void} onClick -  
*/

/**
    * @typedef {Object} ModalConfig
    * @property {string | HTMLElement | null} [title] -
    * @property {string | HTMLElement} content - 
    * @property {ModalVariant} [variant='modal'] -
    * @property {DrawerPosition} [position='right'] -
    * @property {boolean} [closable=true] -
    * @property {ModalAction[]}  [actions] -
    * @property {boolean} [closeOnBackdrop=true] -
    * @property {boolean} [closeOnEsc=true] -
    * @property {() => void} [onOpen] -
    * @property {() => void} [onClose] -
*/

/**
    * @typedef {Object} FocusTrap
    * @property {() => void} activate
    * @property {() => void} deactivate
*/

/**
    * @callback CreateFocusTrap
    * @param {HTMLElement} container
    * @returns {FocusTrap}
*/

/**
    * @typedef {Object} ModalInstance 
    * @property {() => void} open
    * @property {() => void} close
    * @property {() => void} toggle
    * @property {() => boolean} isOpen
    * @property {() => void} destroy
*/

/**
    * @callback CreateModalDrawer 
    * @param {ModalConfig} config
    * @returns {ModalInstance}
*/

export {}



