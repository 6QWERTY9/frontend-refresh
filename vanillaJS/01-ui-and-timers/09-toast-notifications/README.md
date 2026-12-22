# Toast Notifications System

[English](#english) | [Русский](#русский)

![Toast Notifications Preview](./assets/images/preview.jpg)

---

## English

A modular, customizable **Toast Notifications** UI library built with pure JavaScript (Vanilla JS, ES Modules) and zero external dependencies. Designed as a flexible slot-based builder capable of rendering status alerts, tinted cards, compact action snackbars (e.g., `Undo`), and sticky notifications.

### Key Features

* **Slot-Based Card Builder:** Dynamically renders optional status icons, bold titles, message descriptions, interactive action buttons (`actions`), close triggers, and animated progress bars from a single configuration interface.
* **Five Status Types & Two Visual Variants:** Supports `'neutral'`, `'success'`, `'info'`, `'warning'`, and `'error'` types alongside `'dark'` and `'tinted'` card themes.
* **Pausable Timers & Synced Progress Bar:** Each notification runs an isolated countdown (`createPausableTimer`) that pauses on `mouseenter` and resumes from the exact remaining time on `mouseleave`, synchronized with CSS `animation-play-state: paused`.
* **Queue Limit & Smooth Lifecycle:** Automatically evicts the oldest visible toast when `maxToasts` is exceeded, with smooth directional entry/exit animations and double-close protection (`isClosing` guard).
* **Flexible Screen Positioning:** Supports `'top-right'`, `'bottom-right'`, `'top-center'`, and `'bottom-center'` stack placements via `data-position`.
* **Accessibility (a11y) & Security:** Uses `role="alert"` + `aria-live="assertive"` for errors, `role="status"` + `aria-live="polite"` for standard notifications, `aria-atomic="true"`, and safe text insertion via `textContent`.
* **CSS Custom Properties:** Easy theming per container or status using scoped `--toast-*` variables.

### Project Structure

* `index.html` — Demo sandbox page with interactive trigger controls for all toast types and modes.
* `styles/vars.css` & `styles/reset.css` — Base page variables and CSS reset.
* `styles/toast.css` — Standalone toast styles with `--toast-*` variables, status themes, directional animations, and progress bar keyframes.
* `styles/style.css` — Demo control panel layout styles.
* `js/types.js` — JSDoc type definitions (`ToastType`, `ToastVariant`, `ToastPosition`, `ToastOptions`, `ToasterConfig`, `ToasterInstance`, `PausableTimer`).
* `js/timer.js` — Standalone `createPausableTimer` module handling pause, resume, and cleanup.
* `js/toast.js` — Core `createToaster` factory managing the active `Map` queue, DOM rendering, and public API methods.
* `js/main.js` — Entry point demonstrating all configurations, action callbacks, and queue limits.

### Configuration & Public API

#### Manager Options (`ToasterConfig`)
* `position` *(`'top-right' | 'bottom-right' | 'top-center' | 'bottom-center'`, default: `'top-right'`)* — Screen placement for the toast stack.
* `maxToasts` *(number, default: `4`)* — Maximum number of simultaneously visible notifications.
* `duration` *(number, default: `4000`)* — Default auto-dismiss lifetime in milliseconds (`0` disables auto-dismiss).
* `variant` *(`'dark' | 'tinted'`, default: `'dark'`)* — Default visual theme for toast cards.

#### Methods (`ToasterInstance`)
* `show(options)` — Displays a custom toast (`ToastOptions`) and returns its unique `id`.
* `success(message, options?)` — Shorthand for `'success'` notifications.
* `info(message, options?)` — Shorthand for `'info'` notifications.
* `warning(message, options?)` — Shorthand for `'warning'` notifications.
* `error(message, options?)` — Shorthand for `'error'` notifications.
* `dismiss(id)` — Smoothly closes and removes a specific notification by ID.
* `clearAll()` — Dismisses all currently visible notifications.

### Getting Started

Because the project uses native **ES Modules** (`type="module"`), serve the folder via any local development server (such as the **Live Server** extension in VS Code) — no build step required.

---

## Русский

Модульная, настраиваемая библиотека **Тост-уведомлений** на чистом JavaScript (Vanilla JS, ES Modules) без сторонних зависимостей. Построена как гибкий конструктор карточек, позволяющий отображать статусные уведомления, карточки с цветной подложкой, компактные снэкбары с кнопками действий (например, `Undo`) и «липкие» уведомления без автозакрытия.

### Ключевые возможности

* **Конструктор карточки из слотов:** Динамически собирает опциональную иконку статуса, заголовок, текст сообщения, кнопки действий (`actions`), крестик закрытия и полоску прогресс-бара из единого объекта настроек.
* **Пять статусов и два варианта оформления:** Поддерживает типы `'neutral'`, `'success'`, `'info'`, `'warning'`, `'error'` и две темы карточки — `'dark'` и `'tinted'`.
* **Умный таймер с паузой и синхронный прогресс-бар:** Каждое уведомление управляется изолированным таймером (`createPausableTimer`), который ставится на паузу при наведении курсора (`mouseenter`) и продолжает отсчёт ровно с оставшегося времени при уходе курсора (`mouseleave`), синхронизируясь с CSS `animation-play-state: paused`.
* **Контроль очереди и плавный жизненный цикл:** При превышении лимита `maxToasts` автоматически закрывает самое старое уведомление, поддерживает адаптивные анимации появления/исчезновения и защиту от двойного закрытия (`isClosing`).
* **Гибкое позиционирование на экране:** Поддерживает позиции `'top-right'`, `'bottom-right'`, `'top-center'` и `'bottom-center'` через атрибут `data-position`.
* **Доступность (a11y) и безопасность:** Использует `role="alert"` + `aria-live="assertive"` для ошибок, `role="status"` + `aria-live="polite"` для остальных уведомлений, `aria-atomic="true"` и безопасную вставку текста через `textContent`.
* **Кастомизация через CSS-переменные:** Простая настройка цветов, отступов и анимаций через локальные переменные `--toast-*`.

### Архитектура проекта

* `index.html` — Страница-песочница с панелью кнопок для тестирования всех типов и режимов уведомлений.
* `styles/vars.css` и `styles/reset.css` — Базовые переменные страницы и сброс стандартных отступов.
* `styles/toast.css` — Автономные стили уведомлений с переменными `--toast-*`, темами статусов, анимациями появления/исчезновения и прогресс-баром.
* `styles/style.css` — Стили демонстрационной панели управления.
* `js/types.js` — JSDoc-описания типов (`ToastType`, `ToastVariant`, `ToastPosition`, `ToastOptions`, `ToasterConfig`, `ToasterInstance`, `PausableTimer`).
* `js/timer.js` — Изолированный модуль `createPausableTimer` с поддержкой паузы, возобновления и очистки.
* `js/toast.js` — Основная фабрика `createToaster`, управляющая очередью на `Map`, рендером карточек и публичным API.
* `js/main.js` — Точка входа с демонстрацией всех конфигураций, колбэков действий и лимита очереди.

### Конфигурация и публичный API

#### Настройки менеджера (`ToasterConfig`)
* `position` *(`'top-right' | 'bottom-right' | 'top-center' | 'bottom-center'`, по умолчанию: `'top-right'`)* — Позиция стека уведомлений на экране.
* `maxToasts` *(number, по умолчанию: `4`)* — Максимальное количество одновременно видимых уведомлений.
* `duration` *(number, по умолчанию: `4000`)* — Время жизни уведомления по умолчанию в миллисекундах (`0` отключает автозакрытие).
* `variant` *(`'dark' | 'tinted'`, по умолчанию: `'dark'`)* — Стиль оформления карточек по умолчанию.

#### Методы управления (`ToasterInstance`)
* `show(options)` — Создаёт и показывает уведомление (`ToastOptions`), возвращая его уникальный `id`.
* `success(message, options?)` — Быстрый вызов уведомления со статусом `'success'`.
* `info(message, options?)` — Быстрый вызов уведомления со статусом `'info'`.
* `warning(message, options?)` — Быстрый вызов уведомления со статусом `'warning'`.
* `error(message, options?)` — Быстрый вызов уведомления со статусом `'error'`.
* `dismiss(id)` — Плавно закрывает и удаляет конкретное уведомление по его `id`.
* `clearAll()` — Закрывает все активные уведомления на экране.

### Запуск проекта

Поскольку проект использует нативные **ES Modules** (`type="module"`), для локального запуска достаточно открыть папку через любой локальный сервер (например, расширение **Live Server** в VS Code) без необходимости сборки.
