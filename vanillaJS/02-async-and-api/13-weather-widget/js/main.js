import { createWeatherWidget } from './createWeatherWidget.js';

const container = document.querySelector('#weather-widget');
if (container instanceof HTMLElement) {
    createWeatherWidget({ container });
}