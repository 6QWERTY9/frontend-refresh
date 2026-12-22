/** @type {import('./types.js').WriteToClipboard} */
export const writeToClipboard = async (text) => {
    // Primary path: use the modern asynchronous Clipboard API in secure contexts
    if (navigator.clipboard && window.isSecureContext) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (error) {
            console.warn(`Не удалось скопировать в буфер обмена: ${error}`);
        }
    }

    // Fallback path: save current focus before manipulating temporary DOM elements
    const focusEl = document.activeElement;

    // Create an off-screen, read-only textarea to hold the text for selection
    const textareaEl = document.createElement('textarea');
    textareaEl.value = text;
    textareaEl.setAttribute('readonly', 'true');
    textareaEl.style.position = 'fixed';
    textareaEl.style.top = '0';
    textareaEl.style.left = '0';
    textareaEl.style.opacity = '0';

    try {
        // Mount, select text, and trigger legacy copy command
        document.body.append(textareaEl);
        textareaEl.focus();
        textareaEl.select();

        return document.execCommand('copy');
    } catch (error) {
        return false;
    } finally {
        // Clean up temporary element and restore user focus
        textareaEl.remove();
        focusEl?.focus?.();
    }
};


