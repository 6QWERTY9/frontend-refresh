import { createConverterWidget } from './createConverterWidget.js';

const container = document.getElementById('currency-converter');

if (container) {
    createConverterWidget({
        container,
        defaultBase: 'USD',
        defaultQuote: 'RUB',
        defaultAmount: 1
    });
}

