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

export {}
