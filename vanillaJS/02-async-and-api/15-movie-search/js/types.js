// autocomplete types
/** @typedef {string | { label: string, value: string }} AutocompleteItem */

/**
    * @typedef {Object} AutocompleteConfig
    * @property {HTMLElement} container
    * @property {AutocompleteItem[]} [items=[]]
    * @property {(query: string) => Promise<AutocompleteItem[]>} [onSearch]
    * @property {(item: AutocompleteItem) => void} [onSelect]
    * @property {() => void | null} [onClear]
    * @property {string} [placeholder='']
    * @property {number} [debounceDelay=300]
    * @property {number} [minChars=1]
    * @property {string} [emptyText='']
    * @property {string} [loadingText='']
*/

/**
    * @typedef {Object} AutocompleteInstance
    * @property {() => string} getValue
    * @property {(value: string) => void} setValue
    * @property {() => void} clear
    * @property {() => void} destroy
*/

/**
    * @callback  CreateAutocomplete
    * @param {AutocompleteConfig} config
    * @returns {AutocompleteInstance}
*/

/**
    * @callback GetItemLabel
    * @param {AutocompleteItem} item
    * @returns {string}
    */

/**
    *  @typedef {((...args: any[]) => void) & { cancel: () => void }} DebouncedFunction
*/  

/**
    * @callback Debounce
    * @param {(...args: any[]) => void} fn
    * @param {number} [delay=300]
    * @returns {DebouncedFunction}
*/

/**
    * @callback CreateHighlightedFragment
    * @param {string} text
    * @param {string} query
    * @returns {DocumentFragment}
*/


// dropdown types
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


// main types

/**
    * @typedef {Object} MovieItem
    * @property {number} id - уникальный идентификатор фильма на Кинопоиске
    * @property {string} title - название на русском языке
    * @property {string} originalTitle - оригинальное название
    * @property {number | null} year - год выхода
    * @property {number | null} rating - рейтинг Кинопоиска
    * @property {string[]} genres - массив жанров
    * @property {string[]} countries - массив стран
    * @property {number | null} duration - длительность в минутах
    * @property {string} description - полное описание сюжета
    * @property {string} poster - URL постера
    * @property {string} webUrl - ссылка на страницу фильма на Кинопоиске
*/

/** @typedef {'catalog' | 'favorites'} CatalogTab */

/** @typedef {'default' | 'rating' | 'year'} SortMode */

/**
    * @typedef {Object} FavoritesStore
    * @property {(id: number) => boolean} has - проверяет, находится ли фильм в закладках
    * @property {(movie: MovieItem) => boolean} toggle - добавляет или удаляет фильм из закладок и возвращает новое состояние
    * @property {() => MovieItem[]} getAll - возвращает все сохранённые фильмы (новые сверху)
    * @property {() => number} count - возвращает текущее количество закладок
*/

/**
    * @callback CreateFavoritesStore
    * @param {string} [storageKey] - ключ в localStorage
    * @returns {FavoritesStore}
*/

/**
    * Сырой объект фильма из разных эндпоинтов Kinopoisk Unofficial API
    * @typedef {Object} RawKinopoiskMovie
    * @property {number} [kinopoiskId] - ID в эндпоинтах v2.2
    * @property {number} [filmId] - ID в эндпоинтах v2.1 (поиск по ключевому слову)
    * @property {string | null} [nameRu] - русское название
    * @property {string | null} [nameEn] - английское название
    * @property {string | null} [nameOriginal] - оригинальное название
    * @property {number | string | null} [year] - год выхода
    * @property {number | null} [ratingKinopoisk] - рейтинг КП (v2.2)
    * @property {number | string | null} [rating] - рейтинг КП или процент ожидания вида '98%' (v2.1)
    * @property {{ genre?: string }[]} [genres] - список объектов жанров
    * @property {{ country?: string }[]} [countries] - список объектов стран
    * @property {number | null} [filmLength] - длительность в минутах
    * @property {string | null} [description] - полное описание
    * @property {string | null} [shortDescription] - краткое описание
    * @property {string | null} [posterUrlPreview] - превью постера
    * @property {string | null} [posterUrl] - полный постер
    * @property {string | null} [webUrl] - прямая ссылка на Кинопоиск
*/

/**
    * Нормализует сырой ответ API Кинопоиска в единый формат MovieItem
    * @callback NormalizeMovie
    * @param {RawKinopoiskMovie} raw
    * @returns {MovieItem}
*/

/**
    * @typedef {Object} AppUI
    * @property {HTMLElement | null} logoBtn
    * @property {HTMLElement | null} searchContainer
    * @property {HTMLElement[]} navTabs
    * @property {HTMLElement | null} favCountEl
    * @property {HTMLElement | null} genresBar
    * @property {HTMLElement[]} genreChips
    * @property {HTMLElement | null} sectionTitleEl
    * @property {HTMLElement | null} sectionCountEl
    * @property {HTMLElement | null} sortContainer
    * @property {HTMLElement | null} statusEl
    * @property {HTMLElement | null} gridEl
    * @property {HTMLElement | null} modalEl
    * @property {HTMLButtonElement | null} modalCloseBtn
    * @property {HTMLElement | null} modalBodyEl
*/

export {}