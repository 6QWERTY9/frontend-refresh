import { state } from "./state.js";


/** @type {import('./types.js').AudioCtx} */
let audioCtx = null;

export const playNotificationSound = (force = false) => {

    if (state.settings.isMuted && !force) return;

    if (!audioCtx) {
        const AudioContext = (window.AudioContext || window.webkitAudioContext);
        audioCtx = new AudioContext();
    }

    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }

    /** @type {import('./types.js').PlayTone} */
    const playTone = (frequency, startTime, duration) => {
        // Настраиваем генератор мягкой звуковой волны
        const osc = audioCtx.createOscillator();
        osc.type = 'sine'; 
        osc.frequency.setValueAtTime(frequency, startTime);

        // Настраиваем плавное нарастание и затухание громкости, чтобы избежать щелчков
        const gainNode = audioCtx.createGain();
        gainNode.gain.setValueAtTime(0.001, startTime);
        gainNode.gain.exponentialRampToValueAtTime(0.25, startTime + 0.02);
        gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

        // Соединяем цепочку и запускаем по таймингам
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);

        // Запускаем генерацию и планируем автоматическую остановку по таймингам
        osc.start(startTime);
        osc.stop(startTime + duration);
    }

    const now = audioCtx.currentTime;

    playTone(523.25, now, 0.5);
    playTone(659.25, now + 0.15, 0.6);
}