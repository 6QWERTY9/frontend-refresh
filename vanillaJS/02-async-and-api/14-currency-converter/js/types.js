/* canvas types */

/** @typedef {{ date: string, label: string, rate: number }} RatePoint */


/**
    * @typedef {Object} RateChartConfig
    * @property {HTMLCanvasElement} canvas - элемент <canvas class="rate_chart__canvas">, на котором рисуем
    * @property {HTMLElement} tooltipEl - плавающий блок <div class="chart_tooltip">
    * @property {HTMLElement} tooltipRateEl - элемент значения курса внутри тултипа
    * @property {HTMLElement} tooltipDateEl - элемент даты внутри тултипа
    * @property {(rate: number) => string} [formatRate] - функция форматирования числа
*/


/**
    * @typedef {Object} RateChartInstance
    * @property {(points: RatePoint[], isUp: boolean) => void} setData - обновляет состояние графика и перерисовывает его.
    * @property {() => void} destroy -  отписывается от mousemove, mouseleave и ResizeObserver
*/

/**
    * @callback InitRateChart
    * @param {RateChartConfig} config
    * @returns {RateChartInstance} 
*/

/**
    * @typedef {Object} ScreenCoord 
    * @property {number} x
    * @property {number} y
    * @property {RatePoint} point 
*/

/*---*/


/* dropdown types */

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

/*---*/


/* currencyApi types */

/** @typedef {'week' | 'month' | 'year'} Periods*/


/**
    * @typedef {Object} CurrencyMetaValue
    * @property {string} genitive 
    * @property {string} symbol
    * @property {string} [countryCode]
*/

/**
    * @callback FetchJson
    * @template T
    * @param {string} url
    * @returns {Promise<T>} 
*/

/**
    * @callback GetPeriodDays 
    * @param {Periods} period
    * @returns {number} 
*/

/**
    * @typedef {Object} FrankfurterDataItem 
    * @property {string} iso_code
    * @property {string} type
    * @property {string | null} symbol
*/

/**
    * @typedef {Object} CbrValuteItem
    * @property {string} CharCode
    * @property {number} Nominal
    * @property {number} Value
*/

/**
    * @typedef {Object} CbrDailyResponse
    * @property {string} Date
    * @property {Record<string, CbrValuteItem>} Valute
*/

/**
    * @typedef {Object} CurrenciesItem 
    * @property {string} code
    * @property {string} name
    * @property {string} genitive
    * @property {string} symbol
    * @property {string} countryCode
    * @property {string} avatar
*/

/**
    * @typedef {Object} FrankfurterRateItem
    * @property {string} date
    * @property {string} base
    * @property {string} quote
    * @property {number} rate
*/

/**
    * @typedef {Object} HistoryPoint
    * @property {string} date
    * @property {string} label
    * @property {number} rate
*/

/**
    * @typedef {Object} RateHistoryResult
    * @property {'ЕЦБ' | 'ЦБ РФ'} source 
    * @property {number} currentRate 
    * @property {HistoryPoint[]} history
*/

/**
    * @typedef {Object} PopularPairItem
    * @property {string} base
    * @property {string} quote
    * @property {number} rate
*/


/** 
    * @callback FormatISODate 
    * @param {Date | string | number} date
    * @param {string} [separator='-']
    * @returns {string}
*/

/**
    * @callback FormatShortLabel 
    * @param {string} isoDate
    * @returns {string} 
*/

/**
    * @callback DownsamplePoints
    * @param {RatePoint[]} points
    * @param {number} [maxCount=30]
    * @returns {RatePoint[]} 
*/

/**
    *  @callback FetchRateData 
    * @param {string} base
    * @param {string} quote
    * @param {Periods} period
    * @returns {Promise<RateHistoryResult>}
*/


/**
    * @callback CbrExtractRate
    * @param {import('./types.js').CbrDailyResponse} cbrJson 
    * @param {string} base 
    * @param {string} quote
    * @returns {number} 
*/


/*---*/


/**
    * Конфигурация инициализации виджета конвертера валют
    * @typedef {Object} ConverterWidgetConfig
    * @property {HTMLElement | null} container - корневой DOM-элемент, куда монтируется виджет
    * @property {string} [defaultBase] - код исходной валюты по умолчанию (например, 'USD')
    * @property {string} [defaultQuote] - код целевой валюты по умолчанию (например, 'RUB')
    * @property {number} [defaultAmount] - начальная сумма для конвертации
    * @property {string} [storageKey] - ключ в localStorage для сохранения выбранной пары
 */

/**
    * Контроллер управления смонтированным виджетом конвертера валют
    * @typedef {Object} ConverterWidgetInstance
    * @property {() => void} destroy - отписывается от слушателей, уничтожает дочерние компоненты и очищает контейнер
*/

/**
    * Фабрика создания и монтирования виджета конвертера валют
    * @callback CreateConverterWidget
    * @param {ConverterWidgetConfig} config - настройки виджета
    * @returns {Promise<ConverterWidgetInstance | undefined>}
*/
export {}
