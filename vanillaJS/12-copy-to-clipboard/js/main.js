import { createCopy } from './createCopy.js';

// 1. Тест варианта 'text' и метода setText
const textContainer = document.querySelector('#copy-text-container');
const updateBtn = document.querySelector('#update-btn');

const textCopyInstance = createCopy({
    container: textContainer,
    text: 'PROMO-2026',
    variant: 'text',
    onSuccess: (copied) => console.log('Успешно скопирован текст:', copied),
    onError: (err) => console.error('Ошибка:', err),
});

updateBtn.addEventListener('click', () => {
    const randomCode = `PROMO-${Math.floor(1000 + Math.random() * 9000)}`;
    textCopyInstance.setText(randomCode);
});

// 2. Тест варианта 'code'
const codeContainer = document.querySelector('#copy-code-container');
const sampleCode = `export const sum = (a, b) => {\n  return a + b;\n};`;

createCopy({
    container: codeContainer,
    text: sampleCode,
    variant: 'code',
    resetDelay: 1500,
    onSuccess: () => console.log('Сниппет кода в буфере!'),
});

// 3. Тест функции-геттера (берёт актуальное значение из input при клике)
const dynamicInput = document.querySelector('#dynamic-input');
const dynamicContainer = document.querySelector('#copy-dynamic-container');

createCopy({
    container: dynamicContainer,
    text: () => dynamicInput.value,
    variant: 'text',
});
