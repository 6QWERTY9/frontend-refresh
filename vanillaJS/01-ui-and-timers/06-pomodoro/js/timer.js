import {saveState, state} from './state.js';
import {playNotificationSound} from './audio.js';
import {recordCompletedSession} from './tasks.js';

// Кэшируем DOM-элементы таймера и его кнопок управления
const timerMode = document.getElementById('timer_mode');
const timerDecorations = document.getElementById('timer_decorations');
const timerMinutes = document.getElementById('minutes');
const timerSeconds = document.getElementById('seconds');

const timerStartBtn = document.getElementById('start_btn');
const timerModalModeBtns = document.querySelectorAll('.mode_btn');

// Словарь человекочитаемых названий для каждого режима таймера
/** @type {import('./types.js').ModeLabelsMap} */
const MODE_LABELS  = {
    work: 'Работа',
    shortBreak: 'Короткий перерыв',
    longBreak: 'Длинный перерыв'
};

// Словарь (CSS-переменных) под каждый режим
/** @type {import('./types.js').ModeAccent} */
const MODE_ACCENTS = {
    work: {
        color: 'var(--accent-work)',
        glow: 'var(--glow-work)'
    }, 
    shortBreak: {
        color: 'var(--accent-short)',
        glow: 'var(--glow-short)'
    }, 
    longBreak: {
        color: 'var(--accent-long)',
        glow: 'var(--glow-long)'
    }
};


let timerInterval = null;
let endTime = 0;
let tickElements = [];

export const initDial = () => {
    // Очищаем контейнер декораций и сбрасываем массив ссылок
    timerDecorations.innerHTML = '';
    tickElements =  [];

    const fragment = document.createDocumentFragment();

    // Генерируем 60 делений циферблата с шагом 6 градусов (360 / 60)
    for (let i = 0; i < 60; i++) {
        const tickDiv = document.createElement('div');
        tickDiv.classList.add('tick');
        tickDiv.style.transform = `rotate(${i * 6}deg)`
        fragment.append(tickDiv);
        tickElements.push(tickDiv);
    };

    // Вставляем все деления на страницу
    timerDecorations.append(fragment)
};


export const updateDisplay = () => {
    // Форматируем оставшиеся минуты и секунды с ведущим нулём и выводим на экран
    const minutes = String(Math.floor(state.timer.remainingSeconds / 60)).padStart(2, '0');
    const seconds = String(state.timer.remainingSeconds % 60).padStart(2, '0');
    timerMinutes.textContent = minutes;
    timerSeconds.textContent = seconds;


    // Вычисляем количество оставшихся активных делений циферблата из 60
    const currentModeDuration = state.durations[`${state.timer.mode}Minutes`];
    const totalSeconds = currentModeDuration * 60;
    const activeTicksCount = totalSeconds > 0 ? Math.ceil((state.timer.remainingSeconds / totalSeconds) * 60) : 0;

    // Отмечаем пройденные деления шкалы соответствующим классом
    tickElements.forEach((tick, index) => {
        tick.classList.toggle('is_passed', index >= activeTicksCount)
    });

    // Обновляем заголовок вкладки браузера: во время отсчёта выводим время на первое место
    if (state.timer.isActive) {
        document.title = `${minutes}:${seconds} — ${MODE_LABELS[state.timer.mode]}`
    } else {
        document.title = `ChronoTick — Таймер фокусировки`
    }
};

export const startTimer = () => {
    // Защита от повторного запуска, если таймер уже идёт
    if (state.timer.isActive) return;

    // Обновляем статус таймера и переводим кнопку управления в состояние паузы
    state.timer.isActive = true;
    timerStartBtn.classList.add('is_running');
    timerStartBtn.dataset.tooltip = 'Остановить таймер';
    timerStartBtn.ariaLabel = 'Остановить таймер';

    // Вычисляем точное время окончания сессии в миллисекундах от текущего момента
    endTime = Date.now() + (state.timer.remainingSeconds * 1000);

    // Сразу обновляем экран и заголовок вкладки браузера
    updateDisplay();

    // Запускаем регулярную проверку оставшегося времени (4 раза в секунду для высокой точности)
    timerInterval = window.setInterval(() => {
        const remaining = Math.max(0, Math.ceil((endTime - Date.now()) / 1000))

        if (remaining > 0) {
            // Обновляем счётчик секунд и перерисовываем интерфейс, пока время не вышло
            state.timer.remainingSeconds = remaining;
            updateDisplay();
        } else {
            // Фиксируем ноль на экране и запускаем логику завершения сессии
            state.timer.remainingSeconds = 0;
            updateDisplay();
            handleTimerComplete();
        }
    }, 250)
};


export const pauseTimer = () => {
    // Останавливаем активный интервал обратного отсчёта и сбрасываем его идентификатор
    if (timerInterval !== null) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
    // Обновляем статус таймера на паузу и возвращаем кнопке исходное состояние
    state.timer.isActive = false;
    timerStartBtn.classList.remove('is_running');
    timerStartBtn.dataset.tooltip = 'Запустить таймер';
    timerStartBtn.ariaLabel = 'Запустить таймер';

    // Обновляем отображение
    updateDisplay();
};

/** @type {import('./types.js').SwitchMode} */
export const switchMode = (newMode) => {
    // Ставим текущий отсчёт на паузу перед сменой режима
    pauseTimer();

    // Обновляем режим в состоянии, пересчитываем секунды и меняем заголовок
    state.timer.mode = newMode;
    state.timer.remainingSeconds = state.durations[`${newMode}Minutes`] * 60;
    timerMode.textContent = MODE_LABELS[newMode];

    // Применяем цветовые акценты и свечение нового режима к корневым CSS-переменным
    const styleAccent = MODE_ACCENTS[newMode];
    document.documentElement.style.setProperty('--accent-current', styleAccent.color);
    document.documentElement.style.setProperty('--glow-current', styleAccent.glow);

    // Подсвечиваем активную кнопку выбранного режима
    timerModalModeBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.mode === newMode);
    }) 

    // Обновляем отображение
    updateDisplay();
};

const handleTimerComplete = () => {
    // Останавливаем таймер и воспроизводим звуковое уведомление о завершении интервала
    pauseTimer();
    playNotificationSound();

    if (state.timer.mode === 'work') {
        // Записываем завершённую рабочую сессию в статистику и увеличиваем счётчик циклов
        recordCompletedSession(state.durations.workMinutes);

        state.timer.completedSessions += 1;
        saveState();

        // После каждой четвёртой рабочей сессии включаем длинный перерыв, иначе — короткий
        if (state.timer.completedSessions % 4 === 0) {
            switchMode('longBreak'); 
        } else {
            switchMode('shortBreak');
        }
    } else {
        // После окончания любого перерыва возвращаем таймер в рабочий режим
        switchMode('work');
    }
};

export const toggleTimer = () => {
    // Переключаем состояние таймера: ставим на паузу, если он идёт, или запускаем заново
    if (state.timer.isActive) {
        pauseTimer();
    } else {
        startTimer();
    }
};

export const resetTimer = () => {
    // Останавливаем активный отсчёт, возвращаем исходное время текущего режима и обновляем экран
    pauseTimer();

    state.timer.remainingSeconds = state.durations[`${state.timer.mode}Minutes`] * 60;

    updateDisplay();
};














