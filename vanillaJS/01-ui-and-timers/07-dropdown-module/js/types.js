/**
    * Типы для одного пункта выпадающего списка
    * @typedef {Object} DropdownOption
    * @property {string} value - уникальное техническое значение пункта
    * @property {string} label - видимый текст пункта внутри меню
    * @property {string} [triggerLabel] - необязательный короткий текст для кнопки-триггера
    * @property {string} [icon] - необязательная строка с SVG-иконкой
    * @property {string} [color] - необязательный цвет для кружка .dropdown_swatch
    * @property {string} [avatar] - необязательный путь к картинке аватарки
 */

/**
    * @typedef {Object} DropdownConfig
    * @property {DropdownOption[]} options - массив доступных вариантов для выбора
    * @property {string} [placeholder] - текст на кнопке, пока ничего не выбрано
    * @property {boolean} [multiple] - флаг режима мультивыбора с чекбоксами
    * @property {string | string[]} [defaultValue] - начальное выбранное значение
    * @property {(selected: DropdownOption | DropdownOption[] | null) => void} [onChange] - колбэк при изменении выбора
 */

/**
    * Контроллер управления смонтированным выпадающим списком
    * @typedef {Object} DropdownInstance
    * @property {(newValue: string) => void} setValue - программно меняет выбранное значение без вызова onChange
    * @property {() => void} destroy - удаляет слушатели событий и очищает DOM компонента
 */

/**
    * Функция для создания каркаса и рендера выпадающего списка
    * @callback CreateDropdown
    * @param {HTMLElement | null} container - DOM-элемент, в который будет смонтирован выпадающий список
    * @param {DropdownConfig} config - конфиг с параметрами dropdown
    * @returns {DropdownInstance | undefined}
*/ 

/**
    * Вспомогательная функция: решает, рисовать ли слева иконку, цветную точку или аватарку
    * @callback CreatePrefix
    * @param {DropdownOption} option - пункт выпадающего списка
    * @returns {HTMLElement | null}
*/

export {};
