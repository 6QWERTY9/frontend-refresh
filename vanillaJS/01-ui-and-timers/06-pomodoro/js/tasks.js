import {saveState, state} from './state.js';

// Кэшируем основные элементы интерфейса
const todoList = document.getElementById('todo_list');
const historyList = document.getElementById('history_list');

const currentTaskName = document.getElementById('current_task_name');
const currentTaskBadge = document.getElementById('current_task');

const statisticHours = document.getElementById('statistics_hours');
const statisticMinutes = document.getElementById('statistics_minutes');

// Шаблоны SVG-иконок для карточек задач
const FLAME_ICON_SVG = '<svg class="icon pomodoro_counts_icon" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4"/></svg>'
const DELETE_ICON_SVG = '<svg aria-hidden="true" class="icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>'


export const renderTasks = () => {
    // Очищаем текущий список и создаём фрагмент для сборки
    todoList.innerHTML = '';
    const fragment = document.createDocumentFragment();


    state.todos.tasks.forEach(task => {
        // Создаём карточку задачи, привязываем её ID и классы состояний
        const li = document.createElement('li');
        li.classList.add('todo_card');
        li.dataset.id = String(task.id);

        li.classList.toggle('is_completed', task.isCompleted);
        li.classList.toggle('is_active', task.id === state.todos.activeTaskId);

        // Наполняем карточку статичным каркасом и счётчиком выполненных интервалов
        li.innerHTML = `
            <div class="todo_card_status">
                <input type="checkbox" class="todo_checkbox" ${task.isCompleted ? 'checked' : ''}>
                
            </div>
            <div class="todo_card_text">
                <h4 class="todo_card_name"></h4>
                <div class="pomodoro_counts_wrapper">
                    ${FLAME_ICON_SVG.repeat(Math.max(0, task.completedIntervals || 0))}
                </div>
            </div>
            <button type="button" class="todo_delete_btn" aria-label="Удалить задачу">
                ${DELETE_ICON_SVG}
            </button>
        `

        // Безопасно подставляем текст задачи через textContent для защиты от XSS
        const titleElement = li.querySelector('.todo_card_name');
        if (titleElement) {
            titleElement.textContent = task.title;
        }
        fragment.append(li);
    });

    // Вставляем все собранные карточки на страницу за одну операцию
    todoList.append(fragment);

    // Обновляем отображение текущей активной задачи в шапке таймера
    const activeTask = state.todos.tasks.find((item) => item.id === state.todos.activeTaskId);
    currentTaskName.textContent = activeTask?.title ?? 'Не выбрана';
}

export const renderStats = () => {
    const fragment = document.createDocumentFragment();
    const totalMinutes = state.todos.totalFocusMinutes;

    // Переводим общее время фокуса в часы и остаток минут и выводим в шапку
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    statisticHours.textContent = String(hours);
    statisticMinutes.textContent = String(minutes);


    // Очищаем список истории перед новой отрисовкой
    historyList.innerHTML = '';
    
    state.todos.history.forEach(record => {
        // Создаём элемент списка и наполняем его статичным каркасом
        const li = document.createElement('li');
        li.classList.add('history_item');

        li.innerHTML = `
            <div class="history_item_info">
                <span class="history_item_name"></span>
                <span class="history_item_time"></span>
            </div>
            <span class="history_item_duration"></span>
        `

        // Находим внутренние поля и безопасно записываем в них данные сессии
        const historyItemTitle = li.querySelector('.history_item_name');
        const historyItemTime = li.querySelector('.history_item_time');
        const historyItemDuration = li.querySelector('.history_item_duration');

        if (historyItemTitle) {
            historyItemTitle.textContent = record.title;
        }

        if (historyItemTime) {
            historyItemTime.textContent = record.completedAt;
        }

        if (historyItemDuration) {
            historyItemDuration.textContent = `${record.durationMinutes}м`
        }
        fragment.append(li)
    });

    // Вставляем всю собранную историю на страницу за одну операцию
    historyList.append(fragment)
}

/**
    * Создаёт новую задачу, добавляет её в список и назначает активной, если текущая цель ещё не выбрана.  
    * @param {string} title - Текст (название) новой задачи.   
    * @returns {void}  
*/
export const addTask = (title) => {
    // Очищаем введённый текст от лишних пробелов по краям и проверяем на пустоту
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;

    // Формируем объект новой задачи с уникальным ID на основе текущего времени
    /**@type {import('./types.js').Task} */
    const newTask = {
        id: Date.now(),
        title: trimmedTitle,
        isCompleted: false,
        completedIntervals: 0
    };

    state.todos.tasks.push(newTask);

    // Если активная задача ещё не была выбрана, автоматически делаем текущей новую
    if (state.todos.activeTaskId === null) {
        state.todos.activeTaskId = newTask.id;
    }

    // Сохраняем изменения и обновляем интерфейс
    saveState();
    renderTasks();
}

/** @type {import('./types.js').TaskActionById} */
export const toggleTaskComplete = (id) => {
    // Находим задачу по её уникальному ID
    const currentTask = state.todos.tasks.find((task) => task.id === id);
    if (!currentTask) return;

    // Меняем статус выполнения задачи на противоположный
    currentTask.isCompleted = !currentTask.isCompleted;

    // Если выполненная задача была текущей активной, сбрасываем выбор
    if (currentTask.isCompleted && currentTask.id === state.todos.activeTaskId) {
        state.todos.activeTaskId = null;
    };

    // Сохраняем изменения и обновляем интерфейс
    saveState();
    renderTasks();
}

/** @type {import('./types.js').TaskActionById} */
export const deleteTask = (id) => {
    // Создаём новый массив задач, исключая из него удаляемую по ID
    state.todos.tasks = state.todos.tasks.filter((task) => task.id !== id);

    // Если удалённая задача была выбрана текущей, сбрасываем выбор
    if (id === state.todos.activeTaskId) {
        state.todos.activeTaskId = null;
    }

    // Сохраняем изменения и обновляем интерфейс
    saveState();
    renderTasks();
}

/** @type {import('./types.js').TaskActionById} */
export const setActiveTask = (id) => {
    // Находим задачу по ID и проверяем, что она существует и ещё не выполнена
    const task = state.todos.tasks.find((task) => task.id === id);
    if (!task || task.isCompleted) return;

    // Назначаем задачу текущей активной целью для таймера
    state.todos.activeTaskId = id;

    currentTaskBadge.classList.remove('is_hidden')
    // Сохраняем изменения и обновляем интерфейс
    saveState();
    renderTasks();
}


/**
    * Записывает завершённую рабочую сессию в статистику и историю, обновляя счётчик активной задачи.
    * @param {number} durationMinutes - Длительность завершённого интервала в минутах.
    * @returns {void}
 */
export const recordCompletedSession = (durationMinutes) => {
    // Увеличиваем общее дневное время фокуса на длительность завершённой сессии
    state.todos.totalFocusMinutes += durationMinutes;

    // Находим текущую активную задачу и увеличиваем её счётчик выполненных интервалов
    const currentTask = state.todos.tasks.find((task) => task.id === state.todos.activeTaskId);
    if (currentTask) {
        currentTask.completedIntervals += 1;
    }

    // Получаем текущее время завершения сессии в формате ЧЧ:ММ
    const dateNow = new Date().toLocaleTimeString('ru-RU', {hour: '2-digit', minute: '2-digit'});

    // Формируем новую запись для истории и добавляем её в начало списка
    /** @type {import('./types.js').HistoryItem} */
    const newHistoryItem = {
        title: currentTask?.title ?? 'Не выбрана',
        completedAt: dateNow,
        durationMinutes: durationMinutes
    };

    state.todos.history.unshift(newHistoryItem);

    // Сохраняем изменения и обновляем интерфейс
    saveState();
    renderTasks();
    renderStats();
}


todoList.addEventListener('click', (event) => {
    // Проверяем, что клик произошёл по HTML-элементу, и ищем ближайшую карточку задачи
    if (!(event.target instanceof Element)) return;

    const card = event.target.closest('.todo_card');
    if (!card) return;

    const taskId = Number(card.dataset.id);


    // Обрабатываем клик по кнопке удаления (включая вложенную SVG-иконку)
    if (event.target.closest('.todo_delete_btn')) {
        deleteTask(taskId);
        return;
    }

    // Обрабатываем клик по чекбоксу выполнения задачи
    if (event.target.classList.contains('todo_checkbox')) {
        toggleTaskComplete(taskId);
        return;
    }

    // Если клик был по остальной области карточки, делаем задачу активной
    setActiveTask(taskId)
})
