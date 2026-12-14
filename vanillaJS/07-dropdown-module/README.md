# Reusable Dropdown Module

[English](#english) | [Русский](#русский)

![Reusable Dropdown Preview](./assets/images/preview.jpg)

---

## English

A reusable, accessible custom **Dropdown** component built with pure JavaScript (Vanilla JS, ES Modules) without any external libraries or frameworks. Supports single and multi-select modes, visual option markers, CSS-variable theming, and full keyboard navigation.

### Key Features

* **Multiple Display Modes:** standard text options, SVG icons, color swatches, circular avatars, and multi-select mode with custom checkboxes.
* **Full Accessibility (a11y):** semantic ARIA roles (`button`, `listbox`, `option`) and dynamic state attributes (`aria-expanded`, `aria-selected`, `aria-multiselectable`).
* **Isolated Instances:** each `createDropdown` factory call encapsulates its own state via closures (`Set` for selected values, keyboard focus index), while a shared registry automatically closes other open dropdowns on the page.
* **Flexible Styling:** colors, border radii, and transition timings are scoped inside `--dd-*` CSS custom properties, making it easy to theme or override per instance.
* **Performance & Security:** initial option rendering uses `DocumentFragment` for single-pass DOM insertion, and user-facing labels are safely rendered via `textContent`.

### Keyboard Navigation

| Key | Action |
| :--- | :--- |
| `Tab` / `Shift + Tab` | Moves focus to the trigger button (or closes the open menu when focus leaves). |
| `Enter` or `Space` | Opens the closed menu, or selects the currently focused option when open. |
| `ArrowDown` / `ArrowUp` | Opens the menu or cycles focus through options with automatic `scrollIntoView`. |
| `Escape` | Closes the open menu without changing the current selection. |

### Project Structure

* `index.html` — Demo sandbox page with mount containers for four component configurations.
* `styles/vars.css` & `styles/reset.css` — Base page variables and CSS reset.
* `styles/dropdown.css` — Standalone component stylesheet with scoped `--dd-*` variables and smooth transitions.
* `styles/styles.css` — Demo layout grid styles.
* `js/types.js` — JSDoc type definitions (`DropdownOption`, `DropdownConfig`, and function signatures).
* `js/dropdown.js` — Core `createDropdown` factory, rendering logic, and mouse/keyboard event handlers.
* `js/main.js` — Entry point demonstrating all modes and live page background switching via `onChange`.

### Configuration Options (`DropdownConfig`)

* `options` *(DropdownOption[], required)* — Array of option objects containing `value` (string ID), `label` (display text), and optional `icon`, `color`, or `avatar`.
* `placeholder` *(string, default: `'Выберите...'`)* — Placeholder text displayed when no option is selected.
* `multiple` *(boolean, default: `false`)* — Enables multi-select mode with checkboxes and comma-separated labels in the trigger.
* `defaultValue` *(string | string[], optional)* — Initial selected value(s) upon initialization.
* `onChange` *(function, optional)* — Callback triggered whenever the selection changes; receives the selected option object (or an array of selected objects in `multiple` mode).

### Getting Started

Because the project uses native **ES Modules** (`type="module"`), serve the folder via any local development server (such as the **Live Server** extension in VS Code) — no build step required.

---

## Русский

Переиспользуемый кастомный выпадающий список (**Dropdown**) на чистом JavaScript (Vanilla JS, ES Modules) без сторонних библиотек и фреймворков. Компонент поддерживает одиночный и множественный выбор, визуальные маркеры пунктов, кастомизацию через CSS-переменные и полную навигацию с клавиатуры.

### Ключевые возможности

* **Несколько режимов отображения:** классический текстовый список, пункты с SVG-иконками, выбор цвета с индикатором-кружком (`swatch`), пункты с круглыми аватарками и режим мультивыбора с кастомными чекбоксами.
* **Полная доступность (Accessibility):** поддержка семантических ARIA-ролей (`button`, `listbox`, `option`) и динамических атрибутов (`aria-expanded`, `aria-selected`, `aria-multiselectable`).
* **Изоляция экземпляров:** каждый вызов фабрики `createDropdown` хранит своё состояние внутри замыкания (`Set` для выбранных значений, индекс клавиатурного фокуса), а общий реестр открытых списков автоматически закрывает соседние дропдауны при открытии нового.
* **Гибкая стилизованность:** цвета, скругления и тайминги анимаций инкапсулированы в локальных CSS-переменных с префиксом `--dd-*`, что позволяет легко менять тему или переопределять стили точечно.
* **Безопасность и оптимизация:** первичный рендер пунктов выполняется за один проход через `DocumentFragment`, а текстовые метки вставляются безопасно через `textContent`.

### Управление с клавиатуры

| Клавиша | Действие |
| :--- | :--- |
| `Tab` / `Shift + Tab` | Переводит фокус на кнопку-триггер (или закрывает открытое меню при уходе фокуса). |
| `Enter` или `Space` | Открывает закрытый список либо выбирает подсвеченный пункт в открытом меню. |
| `ArrowDown` / `ArrowUp` | Открывает меню или циклически перемещает подсветку по пунктам с автопрокруткой (`scrollIntoView`). |
| `Escape` | Мгновенно закрывает открытый список без изменения текущего выбора. |

### Архитектура проекта

* `index.html` — Страница-песочница с точками монтирования для четырёх конфигураций компонента.
* `styles/vars.css` и `styles/reset.css` — Базовые переменные страницы и сброс стандартных отступов.
* `styles/dropdown.css` — Автономный стилевой модуль компонента с локальными переменными `--dd-*` и плавными анимациями.
* `styles/styles.css` — Стили сетки демонстрационной страницы.
* `js/types.js` — JSDoc-описания типов данных (`DropdownOption`, `DropdownConfig` и сигнатур функций).
* `js/dropdown.js` — Фабрика компонента `createDropdown`, логика рендера и обработчики событий мыши и клавиатуры.
* `js/main.js` — Точка входа с примерами всех режимов и живой сменой фона страницы через колбэк `onChange`.

### Параметры конфигурации (`DropdownConfig`)

* `options` *(DropdownOption[], обязательный)* — Массив объектов пунктов, содержащих `value` (строка-идентификатор), `label` (видимый текст) и опциональные поля `icon`, `color` или `avatar`.
* `placeholder` *(string, по умолчанию: `'Выберите...'`)* — Текст на кнопке, пока не выбран ни один пункт.
* `multiple` *(boolean, по умолчанию: `false`)* — Включает режим мультивыбора с чекбоксами и перечислением выбранных значений через запятую.
* `defaultValue` *(string | string[], опционально)* — Начальное выбранное значение или массив значений при инициализации.
* `onChange` *(function, опционально)* — Функция обратного вызова при изменении выбора; получает выбранный объект опции (или массив объектов в режиме `multiple`).

### Запуск проекта

Поскольку проект использует нативные **ES Modules** (`type="module"`), для локального запуска достаточно открыть папку через любой локальный сервер (например, расширение **Live Server** в VS Code) без необходимости сборки.
