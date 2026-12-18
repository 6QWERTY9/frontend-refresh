# Autocomplete / Combobox Component

[English](#english) | [Русский](#русский)

---

## English

A modular, accessible **Autocomplete / Combobox** UI library built with pure JavaScript (Vanilla JS, ES Modules) and zero external dependencies. Supports both instant local array filtering and asynchronous search callbacks with debounced input, XSS-safe match highlighting, race-condition protection, and full keyboard navigation.

### Key Features

* **Dual Data Modes (Local & Async):** Filters static arrays of strings/objects (`items`) or executes asynchronous search handlers (`onSearch`) returning a `Promise` with automatic loading state display.
* **Built-in Debounce & Cancel Control:** Delays search execution (`debounceDelay`) while typing and cancels pending timers immediately when clearing or selecting an option.
* **Race-Condition Guard (`lastRequestId`):** Tracks request sequence IDs to ensure slow, outdated async responses never overwrite newer search results.
* **XSS-Safe Match Highlighting:** Splits matched substrings via `indexOf` / `slice` and wraps them in `<mark class="autocomplete__highlight">` using DOM text nodes (`createTextNode` / `textContent`) without `innerHTML`.
* **Full Keyboard & ARIA Combobox Support:** Implements `role="combobox"`, `role="listbox"`, `role="option"`, `aria-expanded`, `aria-activedescendant`, cyclic `ArrowUp` / `ArrowDown` navigation with `scrollIntoView`, `Enter` selection, and `Escape` / outside-click dismissal.
* **Glassmorphism Styling & CSS Custom Properties:** Styled with translucent dark glass (`backdrop-filter: blur`) and scoped `--ac-*` variables for effortless customization.

### Project Structure

* `index.html` — Demo sandbox page showcasing both local and asynchronous autocomplete instances.
* `styles/vars.css` & `styles/reset.css` — Base page variables and CSS reset.
* `styles/autocomplete.css` — Standalone component styles with `--ac-*` variables, focus ring, glassmorphic dropdown, and match highlight styling.
* `styles/style.css` — Demo page layout styles.
* `js/types.js` — JSDoc type definitions (`AutocompleteItem`, `AutocompleteConfig`, `AutocompleteInstance`, `DebouncedFunction`).
* `js/utils.js` — Pure helper utilities (`debounce` with `.cancel()`, `getItemLabel`, and `createHighlightedFragment`).
* `js/autocomplete.js` — Core `createAutocomplete` factory managing state, rendering, keyboard navigation, and lifecycle cleanup (`destroy`).
* `js/main.js` — Entry point initializing local and simulated API autocomplete examples.

### Configuration & Public API

#### Component Options (`AutocompleteConfig`)
* `container` *(HTMLElement, required)* — Target DOM container where the widget is mounted.
* `items` *(AutocompleteItem[], default: `[]`)* — Local list of strings or `{ label, value }` objects for synchronous filtering.
* `onSearch` *((query: string) => Promise<AutocompleteItem[]>)* — Optional async search function overriding local `items` filtering.
* `onSelect` *((item: AutocompleteItem) => void)* — Callback fired when an option is selected via click or `Enter`.
* `placeholder` *(string, default: `'Поиск...'`)* — Input placeholder text.
* `debounceDelay` *(number, default: `300`)* — Delay in milliseconds before triggering search after input stops.
* `minChars` *(number, default: `1`)* — Minimum query length required to start searching.
* `emptyText` *(string, default: `'Ничего не найдено'`)* — Status message shown when no matches are found.
* `loadingText` *(string, default: `'Загрузка...'`)* — Status message shown while awaiting `onSearch`.

#### Instance Methods (`AutocompleteInstance`)
* `getValue()` — Returns the current input string.
* `setValue(value)` — Programmatically updates the input value.
* `clear()` — Clears the input, cancels pending searches, closes the dropdown, and focuses the input.
* `close()` — Closes the dropdown list.
* `destroy()` — Cancels active timers, removes all event listeners, and unmounts the component from the DOM.

### Getting Started

Because the project uses native **ES Modules** (`type="module"`), serve the folder via any local development server (such as the **Live Server** extension in VS Code) — no build step required.

---

## Русский

Модульный, доступный UI-компонент **Автокомплит / Умный поиск (Combobox)** на чистом JavaScript (Vanilla JS, ES Modules) без сторонних зависимостей. Поддерживает как мгновенную фильтрацию локальных массивов, так и асинхронный поиск через `Promise` с дебаунсом, безопасной подсветкой совпадений, защитой от устаревших ответов и полной клавиатурной навигацией.

### Ключевые возможности

* **Два источника данных (локальный и асинхронный):** Работает со статическими массивами строк или объектов (`items`), а также с асинхронными функциями поиска (`onSearch`), автоматически отображая индикатор загрузки.
* **Встроенный дебаунс с отменой (`debounce`):** Откладывает запуск поиска на `debounceDelay` мс при быстром наборе текста и мгновенно отменяет отложенный таймер при очистке поля или выборе пункта.
* **Защита от гонки запросов (`lastRequestId`):** Отслеживает порядковый номер запроса, чтобы медленные устаревшие ответы сервера никогда не перезаписывали более свежие результаты.
* **Безопасная подсветка совпадений (без XSS):** Находит совпавшую подстроку через `indexOf` / `slice` и оборачивает её в `<mark class="autocomplete__highlight">` с помощью текстовых узлов DOM (`createTextNode` / `textContent`) без использования `innerHTML`.
* **Полная поддержка клавиатуры и ARIA Combobox:** Реализует `role="combobox"`, `role="listbox"`, `role="option"`, `aria-expanded`, `aria-activedescendant`, циклическую навигацию стрелками `ArrowUp` / `ArrowDown` с автопрокруткой `scrollIntoView`, выбор по `Enter` и закрытие по `Escape` или клику снаружи.
* **Стиль матового стекла и CSS-переменные:** Оформлен в тёмном полупрозрачном стиле (`backdrop-filter: blur`) с локальными переменными `--ac-*` для лёгкой кастомизации.

### Архитектура проекта

* `index.html` — Страница-песочница с примерами локального и асинхронного автокомплита.
* `styles/vars.css` и `styles/reset.css` — Базовые переменные страницы и сброс стандартных отступов.
* `styles/autocomplete.css` — Автономные стили компонента с переменными `--ac-*`, эффектом свечения при фокусе, стеклянным выпадающим списком и подсветкой совпадений.
* `styles/style.css` — Стили демонстрационной страницы.
* `js/types.js` — JSDoc-описания типов (`AutocompleteItem`, `AutocompleteConfig`, `AutocompleteInstance`, `DebouncedFunction`).
* `js/utils.js` — Чистые вспомогательные утилиты (`debounce` с методом `.cancel()`, `getItemLabel` и `createHighlightedFragment`).
* `js/autocomplete.js` — Основная фабрика `createAutocomplete`, управляющая состоянием, рендером, клавиатурной навигацией и очисткой (`destroy`).
* `js/main.js` — Точка входа с демонстрацией локального поиска и имитации API-запросов.

### Конфигурация и публичный API

#### Настройки компонента (`AutocompleteConfig`)
* `container` *(HTMLElement, обязательный)* — DOM-контейнер, внутрь которого монтируется поиск.
* `items` *(AutocompleteItem[], по умолчанию: `[]`)* — Локальный массив строк или объектов `{ label, value }` для синхронной фильтрации.
* `onSearch` *((query: string) => Promise<AutocompleteItem[]>)* — Опциональная асинхронная функция поиска (имеет приоритет над `items`).
* `onSelect` *((item: AutocompleteItem) => void)* — Колбэк, вызываемый при выборе пункта кликом или клавишей `Enter`.
* `placeholder` *(string, по умолчанию: `'Поиск...'`)* — Текст-подсказка в пустом поле ввода.
* `debounceDelay` *(number, по умолчанию: `300`)* — Задержка в миллисекундах перед запуском поиска после остановки ввода.
* `minChars` *(number, по умолчанию: `1`)* — Минимальное количество символов для запуска поиска.
* `emptyText` *(string, по умолчанию: `'Ничего не найдено'`)* — Сообщение, если совпадений не найдено.
* `loadingText` *(string, по умолчанию: `'Загрузка...'`)* — Сообщение во время выполнения асинхронного `onSearch`.

#### Методы управления (`AutocompleteInstance`)
* `getValue()` — Возвращает текущую строку из поля ввода.
* `setValue(value)` — Программно устанавливает значение поля ввода.
* `clear()` — Очищает поле ввода, отменяет ожидающий поиск, закрывает список и возвращает фокус в поле.
* `close()` — Закрывает выпадающий список.
* `destroy()` — Отменяет активные таймеры, снимает все обработчики событий и удаляет компонент из DOM.

### Запуск проекта

Поскольку проект использует нативные **ES Modules** (`type="module"`), для запуска достаточно открыть папку через любой локальный сервер (например, расширение **Live Server** в VS Code) без сборки.
