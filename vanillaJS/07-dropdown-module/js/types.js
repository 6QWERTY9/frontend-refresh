/**
    * Типы для одного пункта выпадающего списка 
    * @typedef {Object} DropdownOption
    * @property {string} value - уникальное техническое значение пункта
    * @property {string} label - видимый текст на экране
    * @property {string} [icon] - необязательная строка с SVG-иконкой
    * @property {string} [color] - необязательный цвет для кружка .dropdown_swatch
    * @property {string} [avatar] - необязательный путь к картинке аватарки
*/

/**
    *
    * @typedef {Object} DropdownConfig
    * @property {DropdownOption[]} options - массив доступных вариантов для выбора.
    * @property {string} [placeholder] - текст на кнопке, пока ничего не выбрано.
    * @property {boolean} [multiple] - флаг режима мультивыбора с чекбоксами
    * @property {string | string[]} [defaultValue] - начальное выбранное значение (строка для одиночного выбора или массив строк для мультивыбора)
    * @property {(selected: DropdownOption | DropdownOption[] | null) => void} [onChange] - необязательная функция обратного вызова, которая сработает при изменении выбора.
*/
/**
    * Функция для создание каркаса и рендера 
    * @callback CreateDropdown
    * @param {HTMLElement | null} container - DOM-элемент, в который будет смонтирован выпадающий список
    * @param {DropdownConfig} config - конфиг с параметрами dropdown
    * @returns {void}
*/

/**
    * Вспомогательная функция он решает нужно ли рисовать слева иконку, цветную точку или аватарку
    * @callback CreatePrefix
    * @param {DropdownOption} option - пункт выпадающего списка 
    * @returns {HTMLElement | null}
*/
export {}