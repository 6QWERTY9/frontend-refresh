/* 1. INTERNAL HELPERS */

/**
 * Resolves local ISO timestamp into a time-of-day period
 * @param {string} isoTime
 * @returns {import('./types.js').TimeOfDay}
 */
const getTimeOfDay = (isoTime) => {
    if (typeof isoTime !== 'string') return 'day';

    const hour = Number(isoTime.split('T')[1].split(':')[0]);
    if (Number.isNaN(hour)) return 'day';

    if (hour >= 5 && hour < 10) return 'morning';
    if (hour >= 10 && hour < 17) return 'day';
    if (hour >= 17 && hour < 21) return 'evening';
    return 'night';
};

/* 2. GEOCODING API */

/** @type {import('./types.js').GetCity} */
export const getCity = async (query) => {
    if (!query || query.trim().length < 2) return [];

    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&language=ru`;

    /** @type {import('./types.js').CityItem[]} */
    const results = [];

    try {
        const res = await fetch(url);

        if (res.ok) {
            const json = await res.json();

            if (json.results) {
                json.results.forEach((city) => {
                    /** @type {import('./types.js').CityItem} */
                    const item = {
                        name: city.name,
                        region: city.admin1,
                        country: city.country,
                        latitude: city.latitude,
                        longitude: city.longitude
                    };

                    results.push(item);
                });
            }
        }
    } catch (error) {
        console.error('Ошибка при получении списка городов:', error);
    }

    return results;
};

/* 3. WEATHER FORECAST API */

/** @type {import('./types.js').GetWeather} */
export const getWeather = async (latitude, longitude) => {
    if (typeof latitude !== 'number' || typeof longitude !== 'number') {
        throw new Error('Некорректные координаты');
    }

    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,relative_humidity_2m,surface_pressure&daily=weather_code,temperature_2m_max,temperature_2m_min&wind_speed_unit=ms&forecast_days=5&timezone=auto`;

    /** @type {import('./types.js').WeatherData} */
    const weatherData = {};

    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`HTTP error: ${response.status}`);

        const json = await response.json();
        if (!json.current || !json.daily) {
            throw new Error('Некорректный формат данных погоды');
        }

        /** @type {import('./types.js').CurrentWeather} */
        weatherData.current = {
            temperature: Math.round(json.current.temperature_2m),
            apparent_temperature: Math.round(json.current.apparent_temperature),
            pressure: Math.round(json.current.surface_pressure * 0.750062),
            wind_speed: Number(json.current.wind_speed_10m.toFixed(1)),
            relative_humidity: json.current.relative_humidity_2m,
            weather_code: json.current.weather_code,
            time_of_day: getTimeOfDay(json.current.time)
        };

        /** @type {import('./types.js').DailyWeatherItem[]} */
        weatherData.daily = [];

        for (let i = 1; i < json.daily.time.length; i++) {
            const dateStr = new Date(`${json.daily.time[i]}T00:00:00`).toLocaleDateString('ru-RU', { weekday: 'short' });
            weatherData.daily.push({
                week_day: dateStr,
                weather_code: json.daily.weather_code[i],
                temperature_min: Math.round(json.daily.temperature_2m_min[i]),
                temperature_max: Math.round(json.daily.temperature_2m_max[i])
            });
        }

        return weatherData;
    } catch (error) {
        console.error(error);
        throw error;
    }
};

