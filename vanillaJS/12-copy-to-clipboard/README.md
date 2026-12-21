# Copy-to-Clipboard Component

[English](#english) | [Русский](#русский)

![Copy-to-Clipboard Preview](./assets/images/preview.jpg)

---

## English

A modular, accessible **Copy-to-Clipboard** UI library built with pure JavaScript (Vanilla JS, ES Modules) and zero external dependencies. Supports inline text snippets, multi-line code blocks, dynamic getter functions, automatic clipboard fallback, spam-click protection, and screen reader announcements.

### Key Features

* **Two Display Variants (`variant`):** Renders either a compact inline pill (`'text'`) for promo codes/links or a horizontal-scrolling block (`'code'`) with a top-right floating copy button.
* **Static Strings & Dynamic Getters:** Accepts either a static string or a getter function (`() => string`) for `text`, resolving the latest value on each copy action, plus programmatic updates via `setText()`.
* **Clipboard API with Legacy Fallback (`writeToClipboard`):** Uses `navigator.clipboard.writeText()` in secure contexts and gracefully falls back to an off-screen `readonly` `<textarea>` with `document.execCommand('copy')` while preserving user focus.
* **Declarative State Transitions & Spam Guard:** Switches between `'idle'`, `'copied'`, and `'error'` states via `data-state` attributes and resets after `resetDelay` ms, clearing previous timers on rapid repeated clicks.
* **Accessibility (a11y) & Scoped CSS Variables:** Announces status changes to screen readers via a visually hidden `role="status"` + `aria-live="polite"` region, updates `aria-label` dynamically, and exposes `--cc-*` CSS custom properties for theming.

### Project Structure

* `index.html` — Demo sandbox showcasing inline promo code copying with live updates, a code snippet block, and a dynamic input getter.
* `styles/vars.css` & `styles/reset.css` — Base page variables and CSS reset.
* `styles/copy.css` — Standalone component styles with `--cc-*` variables, `data-variant` layouts, `data-state` icon switching, and visually hidden live region styles.
* `styles/style.css` — Demo page layout styles.
* `js/types.js` — JSDoc type definitions (`Variant`, `CreateCopyConfig`, `CreateCopyInstance`, `WriteToClipboard`).
* `js/utils.js` — Cross-browser `writeToClipboard` helper with `textarea` fallback and focus restoration.
* `js/createCopy.js` — Core `createCopy` factory managing DOM rendering, state timers, callbacks, and cleanup (`destroy`).
* `js/main.js` — Entry point initializing all three interactive demo scenarios.

### Configuration & Public API

#### Component Options (`CreateCopyConfig`)
* `container` *(HTMLElement, required)* — Target DOM container where the component is mounted.
* `text` *(string | (() => string), required)* — Static text or getter function returning the string to copy.
* `variant` *(`'text' | 'code'`, default: `'text'`)* — Visual layout variant.
* `label` *(string, default: `'Скопировать'`)* — Button `aria-label` in the default idle state.
* `copiedLabel` *(string, default: `'Скопировано'`)* — Button `aria-label` and screen reader status text after copying.
* `resetDelay` *(number, default: `1000`)* — Delay in milliseconds before returning to the `'idle'` state.
* `onSuccess` *((copiedText: string) => void)* — Callback invoked after successful copying.
* `onError` *((error: string) => void)* — Callback invoked if copying fails.

#### Instance Methods (`CreateCopyInstance`)
* `copy()` — Programmatically triggers copying and visual/ARIA feedback.
* `setText(newText)` — Updates the stored text value and refreshes the displayed content.
* `destroy()` — Clears active timers, removes event listeners, and unmounts the component from the DOM.

### Getting Started

Because the project uses native **ES Modules** (`type="module"`), serve the folder via any local development server (such as the **Live Server** extension in VS Code) — no build step required.

---

## Русский

Модульный, доступный UI-компонент **Копирование в буфер обмена (Copy-to-Clipboard)** на чистом JavaScript (Vanilla JS, ES Modules) без сторонних зависимостей. Поддерживает строчные текстовые блоки, многострочные сниппеты кода, динамические функции-геттеры, резервный механизм копирования, защиту от спама кликами и озвучивание статусов для скринридеров.

### Ключевые возможности

* **Два варианта оформления (`variant`):** Отображает компактную строку (`'text'`) для промокодов и ссылок или блок кода (`'code'`) с горизонтальной прокруткой и кнопкой в правом верхнем углу.
* **Статичные строки и динамические геттеры:** Принимает в `text` как обычную строку, так и функцию-геттер (`() => string`), вычисляющую актуальное значение при каждом клике, а также поддерживает программное обновление через `setText()`.
* **Clipboard API с резервным откатом (`writeToClipboard`):** Использует современный `navigator.clipboard.writeText()` в защищённом контексте и автоматически переключается на скрытый `<textarea>` с `document.execCommand('copy')` и сохранением фокуса пользователя при недоступности API.
* **Декларативные состояния и защита от спама кликами:** Переключает иконки состояний `'idle'`, `'copied'` и `'error'` через атрибут `data-state`, возвращаясь в исходное состояние через `resetDelay` мс со сбросом предыдущего таймера при повторных нажатиях.
* **Доступность (a11y) и CSS-переменные:** Озвучивает результат копирования для скринридеров через скрытую живую область `role="status"` + `aria-live="polite"`, обновляет `aria-label` кнопки и настраивается через локальные переменные `--cc-*`.

### Архитектура проекта

* `index.html` — Страница-песочница с тремя сценариями: копирование промокода с генерацией нового значения, блок кода и динамический геттер из поля ввода.
* `styles/vars.css` и `styles/reset.css` — Базовые переменные страницы и сброс стандартных отступов.
* `styles/copy.css` — Автономные стили компонента с переменными `--cc-*`, раскладками `data-variant`, переключением иконок по `data-state` и скрытым статусом для скринридеров.
* `styles/style.css` — Стили демонстрационной страницы.
* `js/types.js` — JSDoc-описания типов (`Variant`, `CreateCopyConfig`, `CreateCopyInstance`, `WriteToClipboard`).
* `js/utils.js` — Кроссбраузерная утилита `writeToClipboard` с fallback через `textarea` и возвратом фокуса.
* `js/createCopy.js` — Основная фабрика `createCopy`, управляющая рендером, таймерами состояний, колбэками и очисткой (`destroy`).
* `js/main.js` — Точка входа с инициализацией всех трёх демонстрационных примеров.

### Конфигурация и публичный API

#### Настройки компонента (`CreateCopyConfig`)
* `container` *(HTMLElement, обязательный)* — DOM-контейнер, внутрь которого монтируется компонент.
* `text` *(string | (() => string), обязательный)* — Строка для копирования или функция-геттер, возвращающая актуальный текст.
* `variant` *(`'text' | 'code'`, по умолчанию: `'text'`)* — Вариант визуального отображения.
* `label` *(string, по умолчанию: `'Скопировать'`)* — Атрибут `aria-label` кнопки в состоянии покоя.
* `copiedLabel` *(string, по умолчанию: `'Скопировано'`)* — Атрибут `aria-label` и текст для скринридера после успешного копирования.
* `resetDelay` *(number, по умолчанию: `1000`)* — Время в миллисекундах до возврата в состояние `'idle'`.
* `onSuccess` *((copiedText: string) => void)* — Колбэк при успешном копировании.
* `onError` *((error: string) => void)* — Колбэк при ошибке копирования.

#### Методы управления (`CreateCopyInstance`)
* `copy()` — Программно запускает копирование и визуальную/ARIA-индикацию.
* `setText(newText)` — Обновляет текст для копирования и перерисовывает его на экране.
* `destroy()` — Очищает активные таймеры, снимает слушатели событий и удаляет компонент из DOM.

### Запуск проекта

Поскольку проект использует нативные **ES Modules** (`type="module"`), для запуска достаточно открыть папку через любой локальный сервер (например, расширение **Live Server** в VS Code) без сборки.
