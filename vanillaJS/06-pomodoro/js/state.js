const STORAGE_KEY = 'CHRONOTICK_STATE';


/**
    * @type {import('./types.js').State} 
*/
export const state = {
    durations: {
        workMinutes: 25,
        shortBreakMinutes: 5,
        longBreakMinutes: 30
    },

    timer: {
        mode: 'work',
        remainingSeconds: 25 * 60,
        isActive: false,
        completedSessions: []
    },

    todos: {
        tasks: [],
        activeTaskId: null,
        history: [],
        totalFocusMinutes: 0
    },

    settings: {
        activeBackgroundIndex: 0,
        isMuted: false,
        currentDate: new Date().toDateString()
    }
}


export const saveState = () => {
    const dataToSave = {
        durations: state.durations,
        todos: state.todos,
        completedSessions: state.timer.completedSessions,
        settings: state.settings
    };

    try {
        const jsonData = JSON.stringify(dataToSave);
        localStorage.setItem(STORAGE_KEY, jsonData);
    } catch (error) {
        console.error('Не удалось сохранить данные:', error)
    }

}

export const loadState = () => {
    const rawData = localStorage.getItem(STORAGE_KEY); // достаем текущие данные 
    const currentDate = new Date().toDateString();

    if (!rawData) return; // если их нет то выходим

    try {
        const parsedData = JSON.parse(rawData);

        /*Восстанавливаем постоянные настройки и список задач которые сохраняются независимо от смены дня */
        if (parsedData.durations) {
            Object.assign(state.durations, parsedData.durations)
        }

        if (parsedData.settings) {
            state.settings.activeBackgroundIndex = parsedData.settings.activeBackgroundIndex ?? 0;
            state.settings.isMuted = parsedData.settings.isMuted ?? false; 
        }

        if (parsedData.todos && Array.isArray(parsedData.todos.tasks)) {
            state.todos.tasks = parsedData.todos.tasks;
            state.todos.activeTaskId = parsedData.todos.activeTaskId ?? null;
        }

        /* Проверка на новый день чтобы решить продолжать ли сегодняшннюю статистику или начать заново*/ 
        if (currentDate === parsedData.settings?.currentDate) {
            state.todos.history = Array.isArray(parsedData.todos?.history) ? parsedData.todos.history : [];
            state.todos.totalFocusMinutes = parsedData.todos?.totalFocusMinutes ?? 0;
            state.timer.completedSessions = parsedData?.completedSessions ?? 0;
        } else { /* при наступлении нового дня сбрасывается только дневная статистика (история, минуты фокуса и счётчик сессий), а новая дата сразу фиксируется в памяти */
            state.todos.history = [];
            state.todos.totalFocusMinutes = 0;
            state.timer.completedSessions = 0;
            state.settings.currentDate = currentDate;
            saveState();
        }

        // синхронизируем стартовые секунды таймера если пользователь ранее изменил их
        state.timer.remainingSeconds = state.durations.workMinutes * 60
    } catch (error) {
        console.error('Ошибка загрузки данных:', error)
    }
}