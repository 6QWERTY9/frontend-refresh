import { createContentSwitcher } from './switcher.js';

const tabsItems = [
    {
        id: 'overview',
        title: 'Обзор',
        content: 'Компонент построен на чистом JavaScript без внешних библиотек. Состояние активной вкладки изолировано в замыкании, что позволяет размещать любое количество независимых переключателей на одной странице.'
    },
    {
        id: 'a11y',
        title: 'Доступность',
        content: 'Поддерживается переключение вкладок стрелками влево и вправо, переход к первой и последней вкладке через Home и End, а также полная синхронизация ARIA-атрибутов.'
    },
    {
        id: 'custom',
        title: 'Кастомизация',
        content: 'Внешний вид легко настраивается через локальные CSS-переменные и готовые варианты оформления solid, outline и filled без изменения исходного кода.'
    },
    {
        id: 'locked',
        title: 'Скоро',
        content: 'Этот раздел пока недоступен.',
        disabled: true
    }
];

const faqItems = [
    {
        id: 'q1',
        title: 'Записываются ли живые сессии и вебинары?',
        content: 'Да, запись каждого занятия автоматически сохраняется в личном кабинете через час после окончания эфира. Доступ к материалам остаётся открытым на протяжении 12 месяцев.'
    },
    {
        id: 'q2',
        title: 'Что делать, если я пропущу неделю обучения?',
        content: 'Все практические задания и конспекты доступны в свободном темпе. Вы сможете догнать программу в удобное время и сдать работы на проверку наставнику без штрафов.'
    },
    {
        id: 'q3',
        title: 'Можно ли использовать компонент в коммерческих проектах?',
        content: 'Конечно, модуль написан на нативных ES-модулях без зависимостей, легко интегрируется в любую вёрстку и поддерживает кастомизацию через CSS-переменные.'
    }
];

// 1. Табы: вариант solid (залитая капсула)
createContentSwitcher(document.getElementById('tabs_solid'), {
    mode: 'tabs',
    variant: 'solid',
    defaultActiveId: 'overview',
    items: tabsItems,
    onChange: (activeItem) => {
        console.log('Активная вкладка (solid):', activeItem.title);
    }
});

// 2. Табы: вариант outline (контурная обводка)
createContentSwitcher(document.getElementById('tabs_outline'), {
    mode: 'tabs',
    variant: 'outline',
    defaultActiveId: 'a11y',
    items: tabsItems
});

// 3. Табы: вариант filled (тёмный вырез на серо-синей подложке)
createContentSwitcher(document.getElementById('tabs_filled'), {
    mode: 'tabs',
    variant: 'filled',
    defaultActiveId: 'custom',
    items: tabsItems
});

// 4. Аккордеон: строгий одиночный режим (allowMultiple: false)
createContentSwitcher(document.getElementById('accordion_single'), {
    mode: 'accordion',
    allowMultiple: false,
    defaultOpenIds: ['q1'],
    items: faqItems,
    onChange: (openItems) => {
        console.log('Открытые секции (одиночный):', openItems.map((item) => item.id));
    }
});

// 5. Аккордеон: свободный множественный режим (allowMultiple: true)
createContentSwitcher(document.getElementById('accordion_multiple'), {
    mode: 'accordion',
    allowMultiple: true,
    defaultOpenIds: ['q1', 'q3'],
    items: faqItems,
    onChange: (openItems) => {
        console.log('Открытые секции (множественный):', openItems.map((item) => item.id));
    }
});
