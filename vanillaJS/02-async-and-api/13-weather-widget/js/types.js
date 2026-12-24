/* 1. CANVAS & WEATHER SCENES */

/**
    * Visual weather scene identifier used in the data-weather attribute
    * @typedef {'clear' | 'cloudy' | 'fog' | 'light-rain' | 'heavy-rain' | 'storm' | 'light-snow' | 'heavy-snow'} WeatherScene
*/

/**
    * Time of day identifier used in the data-time attribute
    * @typedef {'morning' | 'day' | 'evening' | 'night'} TimeOfDay
*/

/**
    * Particle precipitation type
    * @typedef {'rain' | 'snow'} PrecipType
*/

/**
    * Base properties shared by all precipitation particles
    * @typedef {Object} BasePrecipConfig
    * @property {number} count - Total number of particles
    * @property {number} speedY - Base vertical falling speed
    * @property {number} windX - Horizontal wind drift
    * @property {number} opacity - Particle opacity (0 to 1)
*/

/**
    * Rain particle animation configuration
    * @typedef {BasePrecipConfig & { type: 'rain', length: number }} RainConfig
*/

/**
    * Snow particle animation configuration
    * @typedef {BasePrecipConfig & { type: 'snow', radius: number }} SnowConfig
*/

/**
    * Union of supported precipitation configurations
    * @typedef {RainConfig | SnowConfig} PrecipConfig
*/

/**
    * Dictionary mapping precipitation scenes to their animation configs
    * @typedef {Partial<Record<WeatherScene, PrecipConfig>>} PrecipConfigMap
*/

/**
    * Initializes animated weather background on the card canvas
    * @callback InitWeatherCanvas
    * @param {HTMLElement} cardEl
    * @returns {() => void}
*/

/* 2. GEOCODING & WEATHER API */

/**
    * Normalized city location returned by the geocoding API
    * @typedef {Object} CityItem
    * @property {string} name
    * @property {string} [region]
    * @property {string} country
    * @property {number} latitude
    * @property {number} longitude
*/

/**
    * Searches for cities matching the query string
    * @callback GetCity
    * @param {string} query
    * @returns {Promise<CityItem[]>}
*/

/**
    * Current weather metrics for the upper and middle sections of the card
    * @typedef {Object} CurrentWeather
    * @property {number} temperature - Current air temperature (°C)
    * @property {number} apparent_temperature - Feels-like temperature (°C)
    * @property {number} weather_code - WMO weather condition code
    * @property {number} pressure - Atmospheric pressure (mmHg)
    * @property {number} wind_speed - Wind speed (m/s)
    * @property {number} relative_humidity - Relative air humidity (%)
    * @property {TimeOfDay} time_of_day - Local time of day period
*/

/**
    * Single-day forecast summary for the bottom forecast cards
    * @typedef {Object} DailyWeatherItem
    * @property {string} week_day - Short weekday label (e.g. 'пт', 'сб')
    * @property {number} weather_code - WMO weather condition code for the day
    * @property {number} temperature_max - Daytime maximum temperature (°C)
    * @property {number} temperature_min - Nighttime minimum temperature (°C)
*/

/**
    * Combined weather payload returned by getWeather
    * @typedef {Object} WeatherData
    * @property {CurrentWeather} current - Current weather summary
    * @property {DailyWeatherItem[]} daily - 4-day forecast array
*/

/**
    * Fetches current weather and 4-day forecast by geographic coordinates
    * @callback GetWeather
    * @param {number} latitude
    * @param {number} longitude
    * @returns {Promise<WeatherData>}
*/

/* 3. WMO WEATHER CODES */

/**
    * Weather display metadata mapped from a WMO weather code
    * @typedef {Object} WeatherCodeInfo
    * @property {string} label
    * @property {WeatherScene} scene
    * @property {string} icon
*/

/**
    * Resolves a WMO weather code into display metadata and a scene identifier
    * @callback GetWeatherInfo
    * @param {number} code
    * @returns {WeatherCodeInfo}
*/

/* 4. WEATHER WIDGET COMPONENT */

/**
    * Configuration options for createWeatherWidget
    * @typedef {Object} WeatherWidgetConfig
    * @property {HTMLElement} container
    * @property {CityItem} [defaultCity]
    * @property {string | null} [storageKey='weather_widget_city']
    * @property {string} [placeholder='Поиск города...']
*/

/**
    * Public API returned by createWeatherWidget
    * @typedef {Object} WeatherWidgetInstance
    * @property {(city: CityItem) => Promise<void>} setCity
    * @property {() => Promise<void>} refresh
    * @property {() => void} destroy
*/

/**
    * Factory function that mounts a self-contained weather widget
    * @callback CreateWeatherWidget
    * @param {WeatherWidgetConfig} config
    * @returns {WeatherWidgetInstance | undefined}
*/

/**
    * Displays a status or error message inside the widget
    * @callback ShowStatus
    * @param {string} message
    * @param {boolean} [isError]
    * @returns {void}
*/

/**
    * Renders the 4-day forecast list
    * @callback RenderForecast
    * @param {DailyWeatherItem[]} daily
    * @returns {void}
*/

/**
    * Updates all widget DOM nodes and scene attributes with fresh weather data
    * @callback RenderWeather
    * @param {CityItem} city
    * @param {WeatherData} weatherData
    * @returns {void}
*/

/**
    * Loads weather for a specific city and saves it to localStorage
    * @callback SetCity
    * @param {CityItem} city
    * @returns {Promise<void>}
*/

/* 5. AUTOCOMPLETE COMPONENT */

/** @typedef {string | { label: string, value: any }} AutocompleteItem */

/**
    * Configuration options for createAutocomplete
    * @typedef {Object} AutocompleteConfig
    * @property {HTMLElement} container
    * @property {AutocompleteItem[]} [items=[]]
    * @property {(query: string) => Promise<AutocompleteItem[]>} [onSearch]
    * @property {(item: AutocompleteItem) => void} [onSelect]
    * @property {string} [placeholder='']
    * @property {number} [debounceDelay=300]
    * @property {number} [minChars=1]
    * @property {string} [emptyText='']
    * @property {string} [loadingText='']
*/

/**
    * Public API returned by createAutocomplete
    * @typedef {Object} AutocompleteInstance
    * @property {() => string} getValue
    * @property {(value: string) => void} setValue
    * @property {() => void} clear
    * @property {() => void} destroy
*/

/**
    * Factory function that mounts an autocomplete input
    * @callback CreateAutocomplete
    * @param {AutocompleteConfig} config
    * @returns {AutocompleteInstance}
*/

/**
    * Extracts display label from an autocomplete item
    * @callback GetItemLabel
    * @param {AutocompleteItem} item
    * @returns {string}
*/

/**
    * Debounced function wrapper with a cancel method
    * @typedef {((...args: any[]) => void) & { cancel: () => void }} DebouncedFunction
*/

/**
    * Delays function execution until after wait milliseconds have elapsed
    * @callback Debounce
    * @param {(...args: any[]) => void} fn
    * @param {number} [delay=300]
    * @returns {DebouncedFunction}
*/

/**
    * Creates a DocumentFragment with highlighted matching substrings
    * @callback CreateHighlightedFragment
    * @param {string} text
    * @param {string} query
    * @returns {DocumentFragment}
*/

export {};

