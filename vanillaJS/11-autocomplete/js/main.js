import { createAutocomplete } from './autocomplete.js';

const TECHNOLOGIES = [
    'JavaScript',
    'TypeScript',
    'React',
    'Next.js',
    'Vue.js',
    'Svelte',
    'Node.js',
    'Python',
    'GraphQL',
    'Tailwind CSS'
];

// 1. Локальный поиск по массиву
const localContainer = document.querySelector('#local-autocomplete');
if (localContainer instanceof HTMLElement) {
    createAutocomplete({
        container: localContainer,
        items: TECHNOLOGIES,
        placeholder: 'Локальный поиск (например, Script)...',
        debounceDelay: 200,
        onSelect: (item) => console.log('Выбрано локально:', item)
    });
}

// 2. Асинхронный поиск (имитация API-запроса на 500 мс)
const asyncContainer = document.querySelector('#async-autocomplete');
if (asyncContainer instanceof HTMLElement) {
    createAutocomplete({
        container: asyncContainer,
        placeholder: 'Асинхронный поиск с загрузкой...',
        debounceDelay: 350,
        loadingText: 'Ищем на сервере...',
        emptyText: 'Ничего не найдено по вашему запросу',
        onSearch: (query) =>
            new Promise((resolve) => {
                setTimeout(() => {
                    const filtered = TECHNOLOGIES.filter((tech) =>
                        tech.toLowerCase().includes(query.toLowerCase())
                    );
                    resolve(filtered);
                }, 500);
            }),
        onSelect: (item) => console.log('Выбрано из API:', item)
    });
}
