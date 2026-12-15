# Tabs & Accordion Module

[English](#english) | [Русский](#русский)

![Tabs and Accordion Preview](./assets/images/preview.jpg)

---

## English

A modular, accessible **Tabs & Accordion** UI library built with pure JavaScript (Vanilla JS, ES Modules) and zero external dependencies. Designed using the **Facade pattern** (`createContentSwitcher`), which unifies two independent, standalone components (`createTabs` and `createAccordion`) behind a single configuration interface.

### Key Features

* **Facade Architecture:** Use `createContentSwitcher` to switch between `'tabs'` and `'accordion'` modes via configuration, or import `createTabs` and `createAccordion` individually.
* **Three Tab Variants:** Built-in visual themes controlled via `data-variant` (`'solid'`, `'outline'`, and `'filled'`), plus support for disabled tabs.
* **Flexible Accordion Modes:** Supports strict single-item expansion (`allowMultiple: false`) or simultaneous multi-item expansion (`allowMultiple: true`) with smooth CSS Grid height transitions (`grid-template-rows: 0fr -> 1fr`).
* **Full Accessibility (a11y):** Proper ARIA roles (`tablist`, `tab`, `tabpanel`), dynamic state attributes (`aria-selected`, `aria-expanded`, `hidden`), and roving `tabindex` management.
* **Isolated State & Performance:** Each component instance encapsulates its state via closures (`Set` for open accordion items), renders DOM nodes in a single pass with `DocumentFragment`, and safely inserts text via `textContent`.
* **CSS Custom Properties:** Easy theming per instance using scoped `--tabs-*` and `--acc-*` variables.

### Keyboard Navigation

| Component | Key | Action |
| :--- | :--- | :--- |
| **Tabs** | `ArrowRight` / `ArrowLeft` | Cycles focus and activates the next or previous enabled tab. |
| **Tabs** | `Home` / `End` | Jumps to the first or last enabled tab. |
| **Accordion** | `ArrowDown` / `ArrowUp` | Moves focus between enabled section headers. |
| **Accordion** | `Home` / `End` | Moves focus to the first or last enabled header. |
| **Accordion** | `Enter` or `Space` | Expands or collapses the currently focused section. |

### Project Structure

* `index.html` — Demo sandbox page with mount containers for all variants and modes.
* `styles/vars.css` & `styles/reset.css` — Base page variables and CSS reset.
* `styles/tabs.css` — Standalone tab styles with `--tabs-*` variables and `solid` / `outline` / `filled` variants.
* `styles/accordion.css` — Standalone accordion styles with `--acc-*` variables and smooth CSS Grid transitions.
* `styles/styles.css` — Demo grid layout styles.
* `js/types.js` — JSDoc type definitions (`ContentItem`, `TabsConfig`, `AccordionConfig`, `SwitcherConfig`).
* `js/tabs.js` — Standalone `createTabs` module.
* `js/accordion.js` — Standalone `createAccordion` module.
* `js/switcher.js` — Facade `createContentSwitcher` unifying both modules.
* `js/main.js` — Entry point demonstrating all configurations and `onChange` callbacks.

### Configuration Options (`SwitcherConfig`)

* `mode` *(`'tabs' | 'accordion'`, required)* — Determines which component to render.
* `items` *(ContentItem[], required)* — Array of items containing `id` (string), `title` (string), `content` (string), and optional `disabled` (boolean).
* `variant` *(`'solid' | 'outline' | 'filled'`, default: `'solid'`)* — Visual style for `'tabs'` mode.
* `defaultActiveId` *(string, optional)* — Initial active tab ID for `'tabs'` mode.
* `allowMultiple` *(boolean, default: `false`)* — Allows multiple open sections simultaneously in `'accordion'` mode.
* `defaultOpenIds` *(string[], optional)* — Array of initially expanded section IDs in `'accordion'` mode.
* `onChange` *(function, optional)* — Callback triggered on state change; receives the active `ContentItem` in `'tabs'` mode or an array of open `ContentItem[]` in `'accordion'` mode.

### Getting Started

Because the project uses native **ES Modules** (`type="module"`), serve the folder via any local development server (such as the **Live Server** extension in VS Code) — no build step required.

---

## Русский

Модульный, доступный UI-компонент **Табов и Аккордеона** на чистом JavaScript (Vanilla JS, ES Modules) без сторонних библиотек и зависимостей. Построен по **паттерну «Фасад»** (`createContentSwitcher`), который объединяет два независимых автономных модуля (`createTabs` и `createAccordion`) под единым интерфейсом конфигурации.

### Ключевые возможности

* **Архитектура «Фасад»:** Используйте единую функцию `createContentSwitcher` для переключения между режимами `'tabs'` и `'accordion'` через конфиг, либо подключайте `createTabs` и `createAccordion` по отдельности.
* **Три варианта оформления табов:** Готовые визуальные темы через `data-variant` (`'solid'`, `'outline'` и `'filled'`), а также поддержка заблокированных вкладок (`disabled`).
* **Гибкие режимы аккордеона:** Поддержка строгого одиночного раскрытия (`allowMultiple: false`) или одновременного открытия нескольких секций (`allowMultiple: true`) с плавной анимацией высоты на CSS Grid (`grid-template-rows: 0fr -> 1fr`).
* **Полная доступность (a11y):** Семантические ARIA-роли (`tablist`, `tab`, `tabpanel`), динамические атрибуты (`aria-selected`, `aria-expanded`, `hidden`) и управление фокусом через `tabindex`.
* **Изоляция состояния и оптимизация:** Каждый экземпляр хранит состояние в замыкании (`Set` для открытых секций аккордеона), формирует DOM за один проход через `DocumentFragment` и безопасно вставляет текст через `textContent`.
* **Кастомизация через CSS-переменные:** Удобная настройка цветов, скруглений и анимаций через локальные переменные `--tabs-*` и `--acc-*`.

### Управление с клавиатуры

| Компонент | Клавиша | Действие |
| :--- | :--- | :--- |
| **Табы** | `ArrowRight` / `ArrowLeft` | Циклически переводит фокус и активирует следующую или предыдущую доступную вкладку. |
| **Табы** | `Home` / `End` | Переходит к первой или последней доступной вкладке. |
| **Аккордеон** | `ArrowDown` / `ArrowUp` | Перемещает фокус между доступными заголовками секций. |
| **Аккордеон** | `Home` / `End` | Переводит фокус на первый или последний доступный заголовок. |
| **Аккордеон** | `Enter` или `Space` | Раскрывает или сворачивает текущую секцию в фокусе. |

### Архитектура проекта

* `index.html` — Страница-песочница с точками монтирования для всех вариантов и режимов.
* `styles/vars.css` и `styles/reset.css` — Базовые переменные страницы и сброс стандартных отступов.
* `styles/tabs.css` — Автономные стили табов с переменными `--tabs-*` и вариантами `solid` / `outline` / `filled`.
* `styles/accordion.css` — Автономные стили аккордеона с переменными `--acc-*` и плавной анимацией на CSS Grid.
* `styles/styles.css` — Стили сетки демонстрационной страницы.
* `js/types.js` — JSDoc-описания типов данных (`ContentItem`, `TabsConfig`, `AccordionConfig`, `SwitcherConfig`).
* `js/tabs.js` — Автономный модуль вкладок `createTabs`.
* `js/accordion.js` — Автономный модуль аккордеона `createAccordion`.
* `js/switcher.js` — Функция-фасад `createContentSwitcher`, объединяющая оба модуля.
* `js/main.js` — Точка входа с демонстрацией всех конфигураций и колбэков `onChange`.

### Параметры конфигурации (`SwitcherConfig`)

* `mode` *(`'tabs' | 'accordion'`, обязательный)* — Определяет режим отображения компонента.
* `items` *(ContentItem[], обязательный)* — Массив элементов, содержащих `id` (строка), `title` (строка), `content` (строка) и необязательное поле `disabled` (булево).
* `variant` *(`'solid' | 'outline' | 'filled'`, по умолчанию: `'solid'`)* — Вариант дизайна капсулы для режима `'tabs'`.
* `defaultActiveId` *(string, опционально)* — Идентификатор стартовой активной вкладки для режима `'tabs'`.
* `allowMultiple` *(boolean, по умолчанию: `false`)* — Разрешает одновременное открытие нескольких секций в режиме `'accordion'`.
* `defaultOpenIds` *(string[], опционально)* — Массив идентификаторов секций, открытых при старте в режиме `'accordion'`.
* `onChange` *(function, опционально)* — Колбэк при изменении состояния; получает активный объект `ContentItem` в режиме `'tabs'` или массив открытых объектов `ContentItem[]` в режиме `'accordion'`.

### Запуск проекта

Поскольку проект использует нативные **ES Modules** (`type="module"`), для локального запуска достаточно открыть папку через любой локальный сервер (например, расширение **Live Server** в VS Code) без необходимости сборки.
