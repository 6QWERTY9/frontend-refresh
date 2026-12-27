// SVG-иконка стрелки для кнопки-триггера и общий реестр открытых экземпляров для автозакрытия соседних списков
const ARROW_ICON_SVG = `<svg class="dropdown_arrow_icon" aria-hidden="true" focusable="false" xmlns="http://w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>`;
const openInstances = new Set();

/** @type {import('./types.js').CreateDropdown} */
export const createDropdown = (container, config) => {
    if (!container) return;

    // Распаковываем настройки компонента, инициализируем локальное состояние в замыкании и заполняем начальные значения из defaultValue
    const {
        options = [],
        placeholder = 'Выберите...',
        multiple = false,
        defaultValue = null,
        onChange = null
    } = config || {};

    let isOpen = false;
    let focusedIndex = -1;
    const selectedValues = new Set();

    if (Array.isArray(defaultValue)) {
        if (multiple) {
            defaultValue.forEach((val) => {
                selectedValues.add(val);
            });
        } else if (defaultValue.length > 0) {
            selectedValues.add(defaultValue[0]);
        }
    } else if (typeof defaultValue === 'string') {
        selectedValues.add(defaultValue);
    }

    // Создаёт левый визуальный маркер (иконку, цветовой индикатор или аватар), если он указан в объекте опции
    /** @type {import('./types.js').CreatePrefix} */
    const createPrefix = (option) => {
        if (!option.icon && !option.color && !option.avatar) return null;

        const dropdownPrefix = document.createElement('span');
        dropdownPrefix.classList.add('dropdown_prefix');
        dropdownPrefix.setAttribute('aria-hidden', 'true');

        if (option.icon) {
            dropdownPrefix.innerHTML = option.icon;
        } else if (option.color) {
            const swatch = document.createElement('span');
            swatch.classList.add('dropdown_swatch');
            swatch.style.setProperty('--swatch-color', option.color);
            dropdownPrefix.append(swatch);
        } else if (option.avatar) {
            const avatar = document.createElement('img');
            avatar.classList.add('dropdown_avatar');
            avatar.src = option.avatar;
            avatar.alt = '';
            dropdownPrefix.append(avatar);
        }

        return dropdownPrefix;
    };

    container.innerHTML = '';

    // Формируем корневой контейнер компонента и интерактивную кнопку-триггер с атрибутами доступности
    const rootEl = document.createElement('div');
    rootEl.classList.add('dropdown');

    const triggerEl = document.createElement('div');
    triggerEl.classList.add('dropdown_trigger');
    triggerEl.setAttribute('tabindex', '0');
    triggerEl.setAttribute('role', 'button');
    triggerEl.setAttribute('aria-expanded', 'false');

    const valueEl = document.createElement('span');
    valueEl.classList.add('dropdown_value');

    const arrowEl = document.createElement('span');
    arrowEl.classList.add('dropdown_arrow');
    arrowEl.innerHTML = ARROW_ICON_SVG;

    triggerEl.append(valueEl, arrowEl);

    // Собираем dropdown_menu
    const menuEl = document.createElement('div');
    menuEl.classList.add('dropdown_menu');
    menuEl.setAttribute('role', 'listbox');
    if (multiple) menuEl.setAttribute('aria-multiselectable', 'true');

    const optionElements = [];
    const fragment = document.createDocumentFragment();

    options.forEach((option) => {
        const optionEl = document.createElement('div');
        optionEl.classList.add('dropdown_option');
        optionEl.setAttribute('role', 'option');
        optionEl.setAttribute('tabindex', '-1');
        optionEl.dataset.value = option.value;

        if (multiple) {
            const checkboxEl = document.createElement('span');
            checkboxEl.classList.add('dropdown_checkbox');
            checkboxEl.setAttribute('aria-hidden', 'true');

            optionEl.append(checkboxEl);
        }

        const prefixEl = createPrefix(option);

        if (prefixEl) {
            optionEl.append(prefixEl);
        }

        const labelEl = document.createElement('span');
        labelEl.classList.add('dropdown_label');
        labelEl.textContent = option.label;
        optionEl.append(labelEl);

        fragment.append(optionEl);
        optionElements.push(optionEl);
    });

    menuEl.append(fragment);

    rootEl.append(triggerEl, menuEl);
    container.append(rootEl);

    // Синхронизирует классы, ARIA-атрибуты, текст и префикс триггера с текущим состоянием компонента
    const render = () => {
        rootEl.classList.toggle('is_open', isOpen);
        triggerEl.setAttribute('aria-expanded', String(isOpen));

        triggerEl.querySelector('.dropdown_prefix')?.remove();

        const selectedOptions = options.filter((opt) => selectedValues.has(opt.value));

        if (selectedOptions.length === 0) {
            valueEl.textContent = placeholder;
            valueEl.classList.add('is_placeholder');
        } else {
            valueEl.classList.remove('is_placeholder');

            if (multiple) {
                valueEl.textContent = selectedOptions.map((opt) => opt.label).join(', ');
            } else {
                valueEl.textContent = selectedOptions[0].triggerLabel ?? selectedOptions[0].label;

                const prefixEl = createPrefix(selectedOptions[0]);

                if (prefixEl) {
                    triggerEl.prepend(prefixEl);
                }
            }
        }

        optionElements.forEach((optionEl, index) => {
            const isSelected = selectedValues.has(options[index].value);

            optionEl.classList.toggle('is_selected', isSelected);
            optionEl.setAttribute('aria-selected', String(isSelected));

            const isFocused = index === focusedIndex;
            optionEl.classList.toggle('is_focused', isFocused);

            if (isFocused) optionEl.scrollIntoView({ block: 'nearest' });
        });
    };

    // Закрывает выпадающий список
    const closeDropdown = () => {
        if (!isOpen) return;

        isOpen = false;
        focusedIndex = -1;

        openInstances.delete(closeDropdown);
        render();
    };

    // Закрывает все остальные открытые дропдауны на странице
    const openDropdown = () => {
        if (isOpen || options.length === 0) return;

        openInstances.forEach((close) => {
            close();
        });

        isOpen = true;
        openInstances.add(closeDropdown);

        const curr = options.findIndex((opt) => selectedValues.has(opt.value));

        focusedIndex = curr >= 0 ? curr : 0;
        render();
    };

    // Обрабатывает выбор пункта: переключает галочку в мультивыборе или фиксирует значение с закрытием списка в одиночном режиме и вызывает колбэк onChange
    const selectOption = (index) => {
        const option = options[index];

        if (!option) return;

        if (multiple) {
            if (selectedValues.has(option.value)) {
                selectedValues.delete(option.value);
            } else {
                selectedValues.add(option.value);
            }
            render();

            if (typeof onChange === 'function') {
                onChange(options.filter((opt) => selectedValues.has(opt.value)));
            }
        } else {
            selectedValues.clear();
            selectedValues.add(option.value);
            closeDropdown();

            if (typeof onChange === 'function') {
                onChange(option);
            }
        }
    };

    // Навешиваем обработчики мыши: переключение по клику на триггер, делегирование выбора опции и закрытие при клике вне компонента
    triggerEl.addEventListener('click', () => {
        if (isOpen) {
            closeDropdown();
        } else {
            openDropdown();
        }
    });

    menuEl.addEventListener('click', (event) => {
        if (!(event.target instanceof Element)) return;

        const optionEl = event.target.closest('.dropdown_option');

        if (!optionEl) return;

        const index = optionElements.indexOf(optionEl);

        if (index !== -1) selectOption(index);
    });

    const onDocumentClick = (event) => {
        if (isOpen && event.target instanceof Node && !rootEl.contains(event.target)) {
            closeDropdown();
        }
    };

    document.addEventListener('click', onDocumentClick);

    // Обеспечиваем полную навигацию с клавиатуры: перемещение по пунктам стрелками, выбор через Enter/Space и закрытие по Escape/Tab
    triggerEl.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowDown') {
            event.preventDefault();

            if (!isOpen) {
                openDropdown();
            } else {
                focusedIndex = (focusedIndex + 1) % options.length;
                render();
            }
        }

        if (event.key === 'ArrowUp') {
            event.preventDefault();

            if (!isOpen) {
                openDropdown();
            } else {
                focusedIndex = (focusedIndex - 1 + options.length) % options.length;
                render();
            }
        }

        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();

            if (!isOpen) {
                openDropdown();
            } else if (focusedIndex >= 0) {
                selectOption(focusedIndex);
            }
        }

        if (event.key === 'Escape') {
            if (isOpen) {
                event.preventDefault();
                closeDropdown();
            }
        }

        if (event.key === 'Tab') {
            if (isOpen) {
                closeDropdown();
            }
        }
    });

    // Программная смена выбранного значения без повторного вызова onChange
    const setValue = (newValue) => {
        selectedValues.clear();

        if (typeof newValue === 'string') {
            selectedValues.add(newValue);
        }

        render();
    };

    // Очистка глобального слушателя и удаление элемента из DOM
    const destroy = () => {
        closeDropdown();
        document.removeEventListener('click', onDocumentClick);
        rootEl.remove();
    };

    // Выполняем первичную отрисовку компонента при инициализации
    render();

    return { setValue, destroy };
};
