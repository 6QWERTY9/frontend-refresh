import { createAutocomplete } from './autocomplete.js';
import { getCity, getWeather } from './api.js';
import { getWeatherInfo } from './weatherCodes.js';
import { initWeatherScene } from './weatherCanvas.js';

const DEFAULT_CITY = {
    name: 'Благовещенск',
    region: 'Амурская Область',
    country: 'Россия',
    latitude: 50.2796,
    longitude: 127.5405,
};

/** @type {import('./types.js').CreateWeatherWidget} */
export const createWeatherWidget = (config) => {
    const {
        container,
        defaultCity = DEFAULT_CITY,
        storageKey = 'weather_widget_city',
        placeholder = 'Поиск города...'
    } = config;

    if (!container) return;

    const buildWidgetDOM = () => {
        const cardEl = document.createElement('article');
        cardEl.classList.add('weather_card');
        cardEl.dataset.weather = 'clear';
        cardEl.dataset.time = 'day';
        cardEl.dataset.windy = '0';



        const sceneEl = document.createElement('div');
        sceneEl.classList.add('weather_card__scene');
        sceneEl.setAttribute('aria-hidden', 'true');
        const canvasEl = document.createElement('canvas');
        canvasEl.classList.add('scene__canvas');
        sceneEl.append(canvasEl);

        const searchEl = document.createElement('div');
        searchEl.classList.add('weather_search');


        const statusEl = document.createElement('span');
        statusEl.classList.add('weather_card__status');
        statusEl.setAttribute('role', 'status');
        statusEl.setAttribute('aria-live', 'polite');
        statusEl.hidden = true;


        const bodyEl = document.createElement('section');
        bodyEl.classList.add('weather_card__body');


        const currentEl = document.createElement('div');
        currentEl.classList.add('weather_card__current');


        const mainEl = document.createElement('div');
        mainEl.classList.add('weather_card__main');

        const cityEl = document.createElement('h1');
        cityEl.classList.add('weather_card__city');
        cityEl.textContent = '...'
        const regionEl = document.createElement('span');
        regionEl.classList.add('weather_card__region');
        regionEl.textContent = '...'
        const temperatureEl = document.createElement('div');
        temperatureEl.classList.add('weather_card__temp');
        temperatureEl.textContent = '...'
        const feelsEl = document.createElement('span');
        feelsEl.classList.add('weather_card__feels');
        feelsEl.textContent = '...'

        mainEl.append(cityEl, regionEl, temperatureEl, feelsEl);


        const conditionEl = document.createElement('div');
        conditionEl.classList.add('weather_card__condition');
        const descEl = document.createElement('span');
        descEl.classList.add('weather_card__desc');
        descEl.textContent = '...';

        conditionEl.append(descEl);

        currentEl.append(mainEl, conditionEl);


        const metricEl = document.createElement('div');
        metricEl.classList.add('weather_card__metric');

        const metricConfig = [
            { key: 'wind', label: 'Ветер:' }, 
            { key: 'humidity', label: 'Влажность:' }, 
            { key: 'pressure', label: 'Давление:' }
        ]
        const metricValue = {};

        metricConfig.forEach((item) => {
            const cardEl = document.createElement('div');
            cardEl.classList.add('metric_card');

            const cardLabelEl = document.createElement('h2');
            cardLabelEl.classList.add('metric_card__label');
            cardLabelEl.textContent = item.label;
            
            const cardValueEl = document.createElement('span');
            cardValueEl.classList.add('metric_card__value');
            cardValueEl.textContent = '...'

            metricValue[item.key] = cardValueEl;

            cardEl.append(cardLabelEl, cardValueEl);
            metricEl.append(cardEl);
        })


        const forecastEl = document.createElement('div');
        forecastEl.classList.add('weather_card__forecast');

        const forecastListEl = document.createElement('ul');
        forecastListEl.classList.add('forecast_list');

        forecastEl.append(forecastListEl);


        bodyEl.append(currentEl, metricEl, forecastEl);

        cardEl.append(sceneEl, searchEl, statusEl, bodyEl)

        return { cardEl, searchEl, statusEl, bodyEl, cityEl, regionEl, temperatureEl, feelsEl, descEl, metricValue, forecastListEl }
    }

    const ui = buildWidgetDOM();
    container.replaceChildren(ui.cardEl);
    const destroyCanvas = initWeatherScene(ui.cardEl);

    let currentCity = null;

    /** @type {import('./types.js').showStatus} */
    const showStatus = (message, isError = false) => {
        ui.statusEl.textContent = message;
        ui.statusEl.hidden = false;

        if (isError) {
            ui.statusEl.dataset.state = 'error';
        } else {
            delete ui.statusEl.dataset.state
        }
    }

    const hideStatus = () => {
        ui.statusEl.hidden = true;
        ui.statusEl.textContent = '';
        delete ui.statusEl.dataset.state;
    }

/** @type {import('./types.js').RenderForecast} */
    const renderForecast = (daily) => {
        const fragment = document.createDocumentFragment();

        daily.forEach((day) => {
            const itemEl = document.createElement('li');
            itemEl.classList.add('forecast_item');

            const dayEl = document.createElement('span');
            dayEl.classList.add('forecast_item__day');
            dayEl.textContent = day.week_day;

            const iconEl = document.createElement('span');
            iconEl.classList.add('forecast_item__icon');
            iconEl.innerHTML = getWeatherInfo(day.weather_code).icon;

            const temperatureEl = document.createElement('span');
            temperatureEl.classList.add('forecast_item__temp');

            temperatureEl.textContent = `${day.temperature_max}° / ${day.temperature_min}°`;

            itemEl.append(dayEl, iconEl, temperatureEl);
            fragment.append(itemEl);
        });


        ui.forecastListEl.replaceChildren(fragment);
    }

/** @type {import('./types.js').RenderWeather} */
    const renderWeather = (city, weatherData) => {
        const info = getWeatherInfo(weatherData.current.weather_code);

        ui.cardEl.dataset.weather = info.scene;
        ui.cardEl.dataset.time = weatherData.current.time_of_day;
        ui.cardEl.dataset.windy = weatherData.current.wind_speed >= 8 ? '1' : '0';

        ui.cityEl.textContent = city.name;
        ui.regionEl.textContent = city.region ? `${city.region}, ${city.country}`: city.country;

        ui.temperatureEl.textContent = `${weatherData.current.temperature}°`;
        ui.feelsEl.textContent = `Ощущается как ${weatherData.current.apparent_temperature}°`;

        ui.descEl.textContent = info.label;


        ui.metricValue.wind.textContent = `${weatherData.current.wind_speed} м/с`;
        ui.metricValue.humidity.textContent = `${weatherData.current.relative_humidity}%`;
        ui.metricValue.pressure.textContent = `${weatherData.current.pressure} мм`;

        renderForecast(weatherData.daily);
    }

/** @type {import('./types.js').SetCity} */
    const setCity = async (city) => {
        showStatus('Загрузка прогноза...');

        try {
            const data = await getWeather(city.latitude, city.longitude);

            if (!data) throw new Error('Не удалось загрузить прогноз');

            currentCity = city;

            renderWeather(city, data);
            hideStatus();

            if (storageKey) {
                try {
                    localStorage.setItem(storageKey, JSON.stringify(city));
                } catch (error) {
                    console.warn('Не удалось сохранить данные')
                }
            }
        } catch (error) {
            showStatus('Не удалось загрузить прогноз. Проверьте подключение к сети.', true);
        }
    }

    const onSearch = async (query) => {
        const cities = await getCity(query);

        const updateCities = cities.map((city) => (
            {
                label: city.region ? `${city.name}, ${city.region}, ${city.country}` : `${city.name}, ${city.country}`,
                value: city
            }
        ));

        return updateCities;
    }

    const onSelect = (item) => {
        setCity(item.value);
    };

    const autocomplete = createAutocomplete({
        container: ui.searchEl,
        placeholder: placeholder,
        onSearch: onSearch,
        onSelect: onSelect
    });


    const getSavedCity = () => { 
        if (!storageKey) return null;
        try {
            const raw = localStorage.getItem(storageKey);

            if (!raw) return null;

            const parsed = JSON.parse(raw);

            if (typeof parsed.latitude === 'number' && typeof parsed.longitude === 'number' && typeof parsed.name === 'string') {
                return parsed;
            }

            return null;

        } catch (error) {
            return null;
        }
    }
    

    const refresh = async () => {
        if (currentCity) {
            await setCity(currentCity);
        }
    }

    const destroy = () => {
        destroyCanvas();
        autocomplete.destroy();
        ui.cardEl.remove();
    }

    setCity(getSavedCity() ?? defaultCity);

    return { setCity, refresh, destroy };
}
