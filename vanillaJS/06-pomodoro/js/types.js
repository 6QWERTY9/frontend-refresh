
/* Типы для объекта state.js */

/**
    * Описание текущего режима работы таймер
    * @typedef {'work' | 'shortBreak' | 'longBreak'} TimerMode
*/
/**
    * Описание вложенного объекта task
    * @typedef {Object} Task
    * @property {number} id - id задачи
    * @property {string} title - заголовок задачи
    * @property {boolean} isCompleted - флаг, завершена ли задача
    * @property {number} completedIntervals - счетчик интервалов для данной задачи
*/

/**
    * Описание вложенного объекта historyItem
    * @typedef {Object} HistoryItem
    * @property {Task['title']} title - Заголовок завершенной задачи
    * @property {string} completedAt - Время когда задача была завершена 
    * @property {number} durationMinutes - Сколько минут длился этот завершенный подход
*/


/**
    * Описание вложенного объекта durations
    * @typedef {Object} Durations 
    * @property {number} workMinutes - Время работы таймера
    * @property {number} shortBreakMinutes - Время короткого перерыва
    * @property {number} longBreakMinutes - Время длинного перерыва
*/

/**
    * Описание вложенного объекта timer
    * @typedef {Object} Timer 
    * @property {TimerMode} mode - Текущий режим
    * @property {number} remainingSeconds - Оставшиеся секунды
    * @property {boolean} isActive - Флаг, идёт ли отсчёт прямо сейчас
    * @property {number} completedSessions - Счётчик завершённых рабочих сессий подряд
*/

/**
    * Описание вложенного объекта todos
    * @typedef {Object} Todos
    * @property {Task[]} tasks - Список задач
    * @property {number | null} activeTaskId - id активной задачи
    * @property {HistoryItem[]} history - История завершенных задач
    * @property {number} totalFocusMinutes - Общая время работы таймера
*/

/**
    * Описание вложенного объекта settings
    * @typedef {Object} Settings 
    * @property {number} activeBackgroundIndex - Индекс активной фоновой картинки
    * @property {boolean} isMuted - Флаг отключения звука
    * @property {string} currentDate - сегодняшняя календарная дата
*/


/**
    * Описание основного объекта state
    * @typedef {Object} State
    * @property {Durations} durations - Объект с временем работы таймера
    * @property {Timer} timer - Объект с настройками таймера
    * @property {Todos} todos - Объект с задачами пользователя
    * @property {Settings} settings - Объект с общими настройками 
*/

/*-------- */


/* типы для audio.js */

/** @typedef {AudioContext | null} AudioCtx */

/** 
    * @callback  PlayTone
    * Функция для генирации звука завершения таймер 
    * @param {number} frequency - частота в герцах
    * @param {number} startTime - время старта
    * @param {number} duration - длительность в секундах
    * @returns {void}
*/

/*-------- */


/* Типы для tasks.js */

/**
    * Действие над конкретной задачей по её уникальному идентификатору.
    * @callback TaskActionById
    * @param {number} id - Уникальный идентификатор задачи.
    * @returns {void}
*/

/*-------- */

/* Типы для timer.js */

/**
    * @typedef {Object} ModeAccent
    * @property {string} color
    * @property {string} glow
*/

/**
    * @typedef {Record<TimerMode, string>} ModeLabelsMap
*/

/**
    * Переключает текущий режим работы таймера. 
    * @callback SwitchMode
    * @param {TimerMode} newMode - Новый режим таймера ('work', 'shortBreak' или 'longBreak').
    * @returns {void}
*/
/*-------- */

/* Типы для main.js */

/**
    * Проверяет введённую длительность и ограничивает её диапазоном от 1 до 120 минут.
    * @callback ClampDuration
    * @param {string | number} rawValue - Сырое значение из поля ввода.
    * @param {number} fallback - Запасное значение в минутах при некорректном вводе.
    * @returns {number} Валидное количество минут.
*/

/*-------- */

export {}