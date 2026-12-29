import { createMovieApp } from './createMovieApp.js';

createMovieApp().catch((error) => {
    console.error('Ошибка инициализации КиноКаталога:', error);
});

