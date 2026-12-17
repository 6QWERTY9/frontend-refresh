# Modal & Drawer Component

[English](#english) | [Русский](#русский)

---

## English

A reusable, accessible **Modal & Drawer** UI library built with pure JavaScript (Vanilla JS, ES Modules) and zero external dependencies. Powered by a single unified core that seamlessly switches between centered modal dialogs and slide-over side drawers while handling focus trapping, scroll locking, and keyboard navigation.

### Key Features

* **Dual Display Modes (`variant`):** Renders either a centered dialog (`'modal'`) with smooth scale animation or an edge-pinned full-height side panel (`'drawer'`) sliding in from `'right'` or `'left'`.
* **Flexible Content Slots:** Accepts plain strings or custom `HTMLElement` nodes for `title` and `content`, plus configurable `actions` buttons in the footer and an optional close button.
* **Keyboard Focus Trap (`createFocusTrap`):** Keeps `Tab` and `Shift + Tab` cycling strictly inside visible interactive elements within the dialog, and automatically restores focus to the trigger element upon closing.
* **Layout-Safe Body Scroll Lock:** Freezes background page scrolling (`overflow: hidden`) while dynamically compensating for the scrollbar width (`padding-right`) to prevent layout shifts.
* **Smart Dismissal & Transition Guards:** Supports `Escape` key closing, backdrop clicks (protected against accidental text-selection drags via `mousedown`/`mouseup` target verification), and double-trigger guards (`isTransitioning`) during animations.
* **Accessibility (a11y) & Scoped Styling:** Implements `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, and customizable `--modal-*` CSS custom properties.

### Project Structure

* `index.html` — Demo sandbox page showcasing both the centered Modal and slide-over Drawer.
* `styles/vars.css` & `styles/reset.css` — Base page variables and CSS reset.
* `styles/modal-drawer.css` — Standalone component styles with `--modal-*` variables, modal/drawer positioning, and smooth CSS transitions.
* `styles/style.css` — Demo page and sample content card styles.
* `js/types.js` — JSDoc type definitions (`ModalVariant`, `DrawerPosition`, `ModalAction`, `ModalConfig`, `ModalInstance`, `FocusTrap`).
* `js/focus-trap.js` — Isolated accessibility helper managing `createFocusTrap`, `lockBodyScroll`, and `unlockBodyScroll`.
* `js/modal-drawer.js` — Core `createModalDrawer` factory handling DOM assembly, lifecycle methods (`open`, `close`, `toggle`, `isOpen`, `destroy`), and event listeners.
* `js/main.js` — Entry point demonstrating custom HTML injection into both Modal and Drawer instances.

### Configuration & Public API

#### Dialog Options (`ModalConfig`)
* `title` *(`string | HTMLElement | null`, default: `null`)* — Header title text or custom header element.
* `content` *(`string | HTMLElement`, default: `''`)* — Main body text or custom DOM node.
* `variant` *(`'modal' | 'drawer'`, default: `'modal'`)* — Display mode of the dialog.
* `position` *(`'right' | 'left'`, default: `'right'`)* — Slide-in side when `variant` is set to `'drawer'`.
* `closable` *(`boolean`, default: `true`)* — Renders the header close button (`×`).
* `closeOnBackdrop` *(`boolean`, default: `true`)* — Enables closing when clicking directly on the dark overlay.
* `closeOnEsc` *(`boolean`, default: `true`)* — Enables closing when pressing the `Escape` key.
* `actions` *(`ModalAction[]`, default: `[]`)* — Optional footer action buttons (`{ label, variant?, onClick }`).
* `onOpen` / `onClose` *(`() => void`)* — Lifecycle callbacks triggered after opening or closing.

#### Instance Methods (`ModalInstance`)
* `open()` — Locks page scroll, reveals the dialog, and activates the focus trap.
* `close()` — Hides the dialog, restores focus, and unlocks page scroll after the CSS transition.
* `toggle()` — Toggles between open and closed states.
* `isOpen()` — Returns the current open state (`boolean`).
* `destroy()` — Cleans up global event listeners, unlocks scroll if active, and removes the DOM element.

### Getting Started

Because the project uses native **ES Modules** (`type="module"`), serve the folder via any local development server (such as the **Live Server** extension in VS Code) — no build step required.

---

## Русский

Переиспользуемый, доступный UI-компонент **Modal & Drawer** на чистом JavaScript (Vanilla JS, ES Modules) без сторонних зависимостей. Построен на едином ядре, которое умеет работать как в режиме центрального модального окна, так и в режиме выезжающей боковой шторки, автоматически управляя ловушкой фокуса, блокировкой скролла и клавиатурной навигацией.

### Ключевые возможности

* **Два режима отображения (`variant`):** Поддерживает центральное диалоговое окно (`'modal'`) с плавным масштабированием и полновысотную боковую панель (`'drawer'`), выезжающую справа (`'right'`) или слева (`'left'`).
* **Гибкий конструктор слотов:** Принимает обычные строки или готовые `HTMLElement` для заголовка (`title`) и основного содержимого (`content`), а также массив кнопок `actions` в подвале и опциональную кнопку закрытия.
* **Ловушка фокуса (`createFocusTrap`):** Удерживает навигацию клавишами `Tab` и `Shift + Tab` строго внутри видимых интерактивных элементов окна и возвращает фокус на исходную кнопку после закрытия.
* **Блокировка прокрутки без скачков макета:** Замораживает скролл фоновой страницы (`overflow: hidden`) и автоматически компенсирует ширину полосы прокрутки (`padding-right`), предотвращая сдвиг контента.
* **Умное закрытие и защита переходов:** Поддерживает закрытие по `Escape`, клику на тёмный фон (с защитой от случайного закрытия при выделении текста через проверку `mousedown`/`mouseup`) и защиту от двойного запуска во время анимации (`isTransitioning`).
* **Доступность (a11y) и кастомизация:** Использует `role="dialog"`, `aria-modal="true"`, `aria-labelledby` и локальные CSS-переменные `--modal-*` для быстрой настройки темы.

### Архитектура проекта

* `index.html` — Страница-песочница для демонстрации центрального модального окна и боковой шторки.
* `styles/vars.css` и `styles/reset.css` — Базовые переменные страницы и сброс стандартных отступов.
* `styles/modal-drawer.css` — Автономные стили компонента с переменными `--modal-*`, позиционированием режимов и плавными анимациями.
* `styles/style.css` — Стили демонстрационной страницы и примеров карточек контента.
* `js/types.js` — JSDoc-описания типов (`ModalVariant`, `DrawerPosition`, `ModalAction`, `ModalConfig`, `ModalInstance`, `FocusTrap`).
* `js/focus-trap.js` — Изолированный модуль доступности для управления фокусом (`createFocusTrap`) и блокировки скролла (`lockBodyScroll`, `unlockBodyScroll`).
* `js/modal-drawer.js` — Основная фабрика `createModalDrawer`, отвечающая за сборку DOM, жизненный цикл (`open`, `close`, `toggle`, `isOpen`, `destroy`) и обработку событий.
* `js/main.js` — Точка входа с примерами передачи сложного HTML-контента в Modal и Drawer.

### Конфигурация и публичный API

#### Настройки диалога (`ModalConfig`)
* `title` *(`string | HTMLElement | null`, по умолчанию: `null`)* — Текст заголовка или готовый DOM-элемент шапки.
* `content` *(`string | HTMLElement`, по умолчанию: `''`)* — Основной текст или готовый HTML-элемент содержимого.
* `variant` *(`'modal' | 'drawer'`, по умолчанию: `'modal'`)* — Режим отображения окна.
* `position` *(`'right' | 'left'`, по умолчанию: `'right'`)* — Сторона выезда для режима `'drawer'`.
* `closable` *(`boolean`, по умолчанию: `true`)* — Показывать ли кнопку закрытия (`×`) в шапке.
* `closeOnBackdrop` *(`boolean`, по умолчанию: `true`)* — Закрывать ли окно при клике на тёмную подложку.
* `closeOnEsc` *(`boolean`, по умолчанию: `true`)* — Закрывать ли окно по нажатию клавиши `Escape`.
* `actions` *(`ModalAction[]`, по умолчанию: `[]`)* — Необязательный массив кнопок в подвале (`{ label, variant?, onClick }`).
* `onOpen` / `onClose` *(`() => void`)* — Колбэки жизненного цикла при открытии и закрытии.

#### Методы управления (`ModalInstance`)
* `open()` — Блокирует скролл страницы, открывает окно и активирует ловушку фокуса.
* `close()` — Скрывает окно, возвращает фокус на исходный элемент и разблокирует прокрутку после анимации.
* `toggle()` — Переключает состояние окна (открыто/закрыто).
* `isOpen()` — Возвращает текущее состояние открытия (`boolean`).
* `destroy()` — Снимает глобальные обработчики, разблокирует скролл и удаляет элемент из DOM.

### Запуск проекта

Поскольку проект использует нативные **ES Modules** (`type="module"`), для запуска достаточно открыть папку через любой локальный сервер (например, расширение **Live Server** в VS Code) без сборки.
