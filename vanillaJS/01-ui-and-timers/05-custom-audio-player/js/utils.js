
/**
    * Функция для форматирования секунд
    * @param {number} seconds - секунды
    * @returns {string}
*/
export const formatTime = (seconds) => {
    if (isNaN(seconds) || !isFinite(seconds)) return '00:00';

    const strMinutes = String(Math.floor(seconds / 60)).padStart(2, '0');
    const strSeconds = String(Math.floor(seconds % 60)).padStart(2, '0');

    return `${strMinutes}:${strSeconds}`;
}

/**
    * запись в localStorage
    * @param {string} key - имя ячейки в хранилище, например 'player_state'
    * @param {object} data - объект с настройками, который мы хотим сохранить
 */
export const saveState = (key, data) => {
    try {
        const jsonString = JSON.stringify(data);
        localStorage.setItem(key, jsonString)
    } catch (error) {
        console.error('Ошибка сохранения:', error);
    }
}


/**
    * чтение из localStorage
    * @param {string} key - имя ячейки в хранилище, например 'player_state'
    * @returns {Object | null}
 */
export const loadData = (key) => {
    try {
        const rawData = localStorage.getItem(key);

        if (!rawData) return null;

        return JSON.parse(rawData);
    } catch (error) {
        console.error('Ошибка загрузки:', error);
        return null
    }
}