/** @type {import('./types.js').CreatePausableTimer} */
export const createPausableTimer = (callback, duration) => {
    // Internal State
    let timerId = null;
    let startTime = 0;
    let remaining = duration;
    let isDone = false;

    // Core Controls
    const resume = () => {
        if (timerId) return;
        if (isDone) return;

        startTime = Date.now();
        timerId = setTimeout(() => {
            isDone=true;
            timerId=null;
            remaining=0;
            callback()
        }, remaining)
    }

    const pause = () => {
        if (!timerId) return;

        clearTimeout(timerId)
        timerId = null;
        remaining -= Date.now() - startTime;
    }

    const clear = () => {
        remaining = 0;
        isDone = true;

        if (timerId) {
            clearTimeout(timerId);
            timerId = null;
        }
    }

    // Initialization & Public API
    resume();

    return {
        resume,
        pause,
        clear
    }
}