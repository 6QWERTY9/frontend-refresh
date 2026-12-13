import {saveState, state, loadState} from './state.js';
import {playNotificationSound} from './audio.js';
import {renderStats, renderTasks, addTask} from './tasks.js';
import {initDial, updateDisplay, toggleTimer, resetTimer, switchMode} from './timer.js';


// Общие блоки
const container = document.querySelector('.container');
const appBg = document.getElementById('app_bg');

// Кнопки управления на главном экране
const timerStartBtn = document.getElementById('start_btn');
const timerResetBtn = document.getElementById('reset_btn');
const fullScreenBtn = document.getElementById('fullscreen_btn');
const changeBgBtn = document.getElementById('change_bg_btn');
const volumeBtn = document.getElementById('volume_btn');
const currentTaskNotification = document.getElementById('current_task');
const currentTaskCloseBtn = document.getElementById('current_task_close_btn');
const sideBarBtn = document.getElementById('side_bar_btn');

// Модальное окно для добавления задачи
const taskOpenModalBtn = document.getElementById('open_modal_to_add_task_btn');
const taskCloseModalBtn = document.getElementById('close_add_task_modal_btn');
const addTaskModal = document.getElementById('add_task_modal');
const addTaskForm = document.getElementById('add_task_form');
const newTaskInput = document.getElementById('new_task_input');

// Модальное окно настроек
const settingsTimerBtn = document.getElementById('setting_timer_btn');
const settingsModal = document.getElementById('settings_modal');
const settingsModalCloseBtn = document.getElementById('close_settings_modal_btn');
const modeBtns = document.querySelectorAll('.mode_btn');
const workDurationInput = document.getElementById('work_duration_input');
const shortDurationInput = document.getElementById('short_duration_input');
const longDurationInput = document.getElementById('long_duration_input');
const testSoundBtn = document.getElementById('test_sound_btn');
const saveSettingBtn = document.getElementById('save_settings_btn');

const BACKGROUNDS = [
    './assets/images/bg-forest.webp',
    './assets/images/bg-mountains.webp',
    './assets/images/bg-rain.webp',
    './assets/images/bg-space.webp'
];


const applyBackgrounds = () => {
    // Получаем индекс активного фона из настроек
    const currentBg = state.settings.activeBackgroundIndex;

    // Берём путь к картинке с запасным вариантом (первый фон), если индекс некорректен
    const bgUrl = BACKGROUNDS[currentBg] ?? BACKGROUNDS[0];

    // Устанавливаем фоновое изображение для элемента страницы
    appBg.style.backgroundImage = `url(${bgUrl})`;
};

const updateVolumeUI = () => {
    if (state.settings.isMuted) {
        // Если звук выключен, добавляем класс состояния и меняем подсказку на включение
        volumeBtn.classList.add('is_muted');
        volumeBtn.dataset.tooltip = 'Включить звук';
        volumeBtn.ariaLabel = 'Включить звук';
    } else {
        // Если звук активен, убираем класс состояния и меняем подсказку на выключение
        volumeBtn.classList.remove('is_muted');
        volumeBtn.dataset.tooltip = 'Выключить звук';
        volumeBtn.ariaLabel = 'Выключить звук';
    }
}

/** @type {import('./types.js').ClampDuration} */
const clampDuration = (rawValue, fallback) => {
    // Преобразуем входное значение в число и проверяем его корректность
    const numRawValue = Number.parseInt(rawValue);

    if (Number.isNaN(numRawValue)) {
        return fallback;
    } 

    // Ограничиваем число границами от 1 до 120 минут
    return Math.min(120, Math.max(1, numRawValue));
}

const initApp = () => {
    // Загружаем сохранённое состояние приложения из localStorage
    loadState();

    // Подставляем актуальные настройки длительности режимов в поля модального окна
    const strWorkMinutes = String(state.durations.workMinutes);
    const strShortBreakMinutes = String(state.durations.shortBreakMinutes);
    const strLongBreakMinutes = String(state.durations.longBreakMinutes);

    workDurationInput.value = strWorkMinutes;
    shortDurationInput.value = strShortBreakMinutes;
    longDurationInput.value = strLongBreakMinutes;

    // Инициализируем и отрисовываем все визуальные блоки интерфейса
    initDial();
    applyBackgrounds();
    updateVolumeUI();
    renderTasks();
    renderStats();
    updateDisplay();
}

timerStartBtn.addEventListener('click', toggleTimer);
timerResetBtn.addEventListener('click', resetTimer);

currentTaskCloseBtn.addEventListener('click', () => {
    currentTaskNotification.classList.add('is_hidden');
});


changeBgBtn.addEventListener('click', () => {
    state.settings.activeBackgroundIndex = (state.settings.activeBackgroundIndex + 1) % BACKGROUNDS.length;

    applyBackgrounds();
    saveState();
});

volumeBtn.addEventListener('click', () => {
    state.settings.isMuted = !state.settings.isMuted;

    updateVolumeUI();
    saveState();
});


sideBarBtn.addEventListener('click', () => {
    // Переключаем видимость боковой панели
    container.classList.toggle('is_sidebar_hidden');

    // Обновляем подсказки кнопки в зависимости от текущего состояния панели
    if (container.classList.contains('is_sidebar_hidden')) {
        sideBarBtn.dataset.tooltip = 'Открыть панель';
        sideBarBtn.ariaLabel = 'Открыть панель';
    } else {
        sideBarBtn.dataset.tooltip = 'Свернуть панель';
        sideBarBtn.ariaLabel = 'Свернуть панель';
    }
});

fullScreenBtn.addEventListener('click', () => {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen();
    } else {
            document.exitFullscreen();
    }
});

document.addEventListener('fullscreenchange', () => {
    const isFullscreen = Boolean(document.fullscreenElement);

    container.classList.toggle('is_sidebar_hidden', isFullscreen);

    if (isFullscreen) {
        fullScreenBtn.dataset.tooltip = 'Выйти из полноэкранного режима'
        fullScreenBtn.ariaLabel = 'Выйти из полноэкранного режима'
    } else {
        fullScreenBtn.dataset.tooltip = 'На весь экран'
        fullScreenBtn.ariaLabel = 'На весь экран'
    }
});


taskOpenModalBtn.addEventListener('click', () => {
    addTaskModal.classList.add('is_open');
    newTaskInput.focus();
});
taskCloseModalBtn.addEventListener('click', () => {
    addTaskModal.classList.remove('is_open');
});
addTaskModal.addEventListener('click', (event) => {
    if (addTaskModal === event.target) addTaskModal.classList.remove('is_open');
})
addTaskForm.addEventListener('submit', (event) => {
    event.preventDefault();
    addTask(newTaskInput.value);
    newTaskInput.value = '';
    addTaskModal.classList.remove('is_open');
});


settingsTimerBtn.addEventListener('click', () => {
    workDurationInput.value = state.durations.workMinutes;
    shortDurationInput.value = state.durations.shortBreakMinutes;
    longDurationInput.value = state.durations.longBreakMinutes;

    settingsModal.classList.add('is_open');
});
settingsModalCloseBtn.addEventListener('click', (event) => {
    settingsModal.classList.remove('is_open');
});
settingsModal.addEventListener('click', (event) => {
    if (event.target === settingsModal) settingsModal.classList.remove('is_open');
});

modeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        switchMode(btn.dataset.mode)
    })
});

testSoundBtn.addEventListener('click', () => playNotificationSound(true));

saveSettingBtn.addEventListener('click', () => {
    state.durations.workMinutes = clampDuration(workDurationInput.value, 25);
    state.durations.shortBreakMinutes = clampDuration(shortDurationInput.value, 5);
    state.durations.longBreakMinutes = clampDuration(longDurationInput.value, 30);

    saveState();
    switchMode(state.timer.mode);

    settingsModal.classList.remove('is_open');
})


document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        settingsModal.classList.remove('is_open');
        addTaskModal.classList.remove('is_open');
    }
})

initApp();

