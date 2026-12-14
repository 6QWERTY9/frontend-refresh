import { createDropdown } from './dropdown.js';

// 1. Обычный текстовый дропдаун (проверка placeholder)
createDropdown(document.getElementById('text_dropdown'), {
    placeholder: 'Выберите отдел',
    options: [
        { value: 'marketing', label: 'Marketing' },
        { value: 'development', label: 'Development' },
        { value: 'design', label: 'Product Design' },
        { value: 'analytics', label: 'Data Analytics' },
        { value: 'support', label: 'Customer Support' }
    ]
});

// 2. Дропдаун с иконками и аватаркой
createDropdown(document.getElementById('icon_dropdown'), {
    defaultValue: 'docs',
    options: [
        {
            value: 'docs',
            label: 'Документация',
            icon: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></svg>'
        },
        {
            value: 'edit',
            label: 'Редактирование',
            icon: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/></svg>'
        },
        {
            value: 'user',
            label: 'Анна Смирнова',
            avatar: './assets/images/avatar-ref.jpg'
        }
    ]
});

// 3. Дропдаун с цветными точками + живая смена фона страницы через onChange
createDropdown(document.getElementById('color_dropdown'), {
    defaultValue: 'cobalt',
    options: [
        { value: 'cobalt', label: 'Cobalt Blue', color: '#3357a0' },
        { value: 'sandy', label: 'Sandy Orange', color: '#f4a261' },
        { value: 'emerald', label: 'Emerald Green', color: '#2a9d8f' },
        { value: 'crimson', label: 'Coral Red', color: '#e76f51' },
        { value: 'slate', label: 'Deep Graphite', color: '#1e2433' }
    ],
    onChange: (selected) => {
        if (selected && !Array.isArray(selected) && selected.color) {
            document.documentElement.style.setProperty('--main-bg', selected.color);
        }
    }
});

// 4. Мультивыбор с чекбоксами
createDropdown(document.getElementById('multi_dropdown'), {
    placeholder: 'Выберите ингредиенты',
    multiple: true,
    defaultValue: ['avocado', 'broccoli'],
    options: [
        { value: 'avocado', label: 'Avocado' },
        { value: 'broccoli', label: 'Broccoli' },
        { value: 'spinach', label: 'Spinach' },
        { value: 'tomato', label: 'Cherry Tomato' },
        { value: 'salmon', label: 'Smoked Salmon' }
    ],
    onChange: (selectedList) => {
        console.log('Выбранные пункты:', selectedList);
    }
});
