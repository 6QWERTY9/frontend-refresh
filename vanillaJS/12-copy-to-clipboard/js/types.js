/**
 * Visual layout variant for the copy component.
 * @typedef {'text' | 'code'} Variant
 */

/**
 * Configuration options for initializing the copy component.
 * @typedef {Object} CreateCopyConfig
 * @property {HTMLElement} container - Target DOM element where the component will be mounted.
 * @property {string | (() => string)} text - Static string or getter function returning the text to copy.
 * @property {Variant} [variant='text'] - Display style variant ('text' for inline text, 'code' for code blocks).
 * @property {string} [label='Скопировать'] - Accessible button label in the default idle state.
 * @property {string} [copiedLabel='Скопировано'] - Accessible button label and screen reader announcement after copying.
 * @property {number} [resetDelay=1000] - Delay in milliseconds before resetting the button state back to idle.
 * @property {(copiedText: string) => void} [onSuccess] - Callback invoked when text is successfully copied.
 * @property {(error: string) => void} [onError] - Callback invoked when copying fails.
 */

/**
 * Public API returned by the createCopy factory function.
 * @typedef {Object} CreateCopyInstance
 * @property {() => Promise<void>} copy - Programmatically triggers the copy action and UI feedback.
 * @property {(newText: string) => void} setText - Updates the stored text and refreshes the displayed content.
 * @property {() => void} destroy - Cleans up active timers, removes event listeners, and unmounts the DOM element.
 */

/**
 * Factory function that creates and mounts a copy-to-clipboard component.
 * @callback CreateCopy
 * @param {CreateCopyConfig} config - Component initialization settings.
 * @returns {CreateCopyInstance} Public instance methods to control the component.
 */

/**
 * Utility function that writes a string to the system clipboard with a fallback mechanism.
 * @callback WriteToClipboard
 * @param {string} text - The text string to copy into the clipboard.
 * @returns {Promise<boolean>} Resolves to true if copying succeeded, or false otherwise.
*/

export {};
