/* 1. SVG WEATHER ICONS */

const SUN_SVG = `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`;
const CLOUD_SVG = `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></svg>`;
const RAIN_SVG = `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M16 14v6"/><path d="M8 14v6"/><path d="M12 16v6"/></svg>`;
const STORM_SVG = `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 16.326A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 .5 8.973"/><path d="m13 12-3 5h4l-3 5"/></svg>`;
const SNOW_SVG = `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M8 15h.01"/><path d="M8 19h.01"/><path d="M12 17h.01"/><path d="M12 21h.01"/><path d="M16 15h.01"/><path d="M16 19h.01"/></svg>`;
const FOG_SVG = `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M16 17H7"/><path d="M17 21H9"/></svg>`;

/* 2. WMO CODE MAPPING */

/** @type {import('./types.js').WeatherCodeInfo} */
const DEFAULT_WEATHER = {
    label: 'Облачно',
    scene: 'cloudy',
    icon: CLOUD_SVG,
};

/** @type {[number[], import('./types.js').WeatherCodeInfo][]} */
const WEATHER_GROUPS = [
    [[0, 1], { label: 'Ясно', scene: 'clear', icon: SUN_SVG }],
    [[2, 3], { label: 'Облачно', scene: 'cloudy', icon: CLOUD_SVG }],
    [[45, 48], { label: 'Туман', scene: 'fog', icon: FOG_SVG }],
    [[51, 53, 55, 61, 80], { label: 'Небольшой дождь', scene: 'light-rain', icon: RAIN_SVG }],
    [[56, 57, 63, 65, 66, 67, 81, 82], { label: 'Сильный дождь', scene: 'heavy-rain', icon: RAIN_SVG }],
    [[71, 77, 85], { label: 'Небольшой снег', scene: 'light-snow', icon: SNOW_SVG }],
    [[73, 75, 86], { label: 'Сильный снег', scene: 'heavy-snow', icon: SNOW_SVG }],
    [[95, 96, 99], { label: 'Гроза', scene: 'storm', icon: STORM_SVG }],
];

/** @type {Map<number, import('./types.js').WeatherCodeInfo>} */
const WEATHER_CODES = new Map(
    WEATHER_GROUPS.flatMap(([codes, info]) =>
        codes.map((code) => [code, info])
    )
);

/* 3. PUBLIC RESOLVER */

/** @type {import('./types.js').GetWeatherInfo} */
export const getWeatherInfo = (code) => {
    return WEATHER_CODES.get(code) ?? DEFAULT_WEATHER;
};
