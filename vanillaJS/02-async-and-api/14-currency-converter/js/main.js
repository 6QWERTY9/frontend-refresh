import { initRateChart } from './canvas.js';

const canvas = document.querySelector('.rate_chart__canvas');
const tooltipEl = document.querySelector('.chart_tooltip');
const tooltipRateEl = document.querySelector('.chart_tooltip__rate');
const tooltipDateEl = document.querySelector('.chart_tooltip__date');

const formatRate = (rate) => rate.toFixed(2).replace('.', ',');

const chart = initRateChart({
    canvas,
    tooltipEl,
    tooltipRateEl,
    tooltipDateEl,
    formatRate
});

const mockSets = {
    week: {
        isUp: true,
        points: [
            { date: '2026-12-19', label: '19 дек.', rate: 96.11 },
            { date: '2026-12-20', label: '20 дек.', rate: 96.45 },
            { date: '2026-12-21', label: '21 дек.', rate: 96.20 },
            { date: '2026-12-22', label: '22 дек.', rate: 97.05 },
            { date: '2026-12-23', label: '23 дек.', rate: 97.60 },
            { date: '2026-12-24', label: '24 дек.', rate: 97.92 },
            { date: '2026-12-25', label: '25 дек.', rate: 98.37 }
        ]
    },
    month: {
        isUp: true,
        points: [
            { date: '2026-11-26', label: '26 нояб.', rate: 95.40 },
            { date: '2026-12-01', label: '1 дек.', rate: 96.15 },
            { date: '2026-12-06', label: '6 дек.', rate: 95.80 },
            { date: '2026-12-11', label: '11 дек.', rate: 96.90 },
            { date: '2026-12-16', label: '16 дек.', rate: 97.45 },
            { date: '2026-12-21', label: '21 дек.', rate: 97.10 },
            { date: '2026-12-25', label: '25 дек.', rate: 98.37 }
        ]
    },
    year: {
        isUp: false,
        points: [
            { date: '2026-01-25', label: '25 янв.', rate: 102.40 },
            { date: '2026-03-25', label: '25 мар.', rate: 100.85 },
            { date: '2026-05-25', label: '25 мая', rate: 99.20 },
            { date: '2026-07-25', label: '25 июл.', rate: 101.10 },
            { date: '2026-09-25', label: '25 сен.', rate: 97.80 },
            { date: '2026-11-25', label: '25 нояб.', rate: 96.50 },
            { date: '2026-12-25', label: '25 дек.', rate: 98.37 }
        ]
    }
};

chart.setData(mockSets.month.points, mockSets.month.isUp);

document.querySelectorAll('.period_btn').forEach((btn) => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.period_btn').forEach((b) => {
            b.setAttribute('aria-pressed', 'false');
        });
        btn.setAttribute('aria-pressed', 'true');

        const key = btn.dataset.period;
        const set = mockSets[key];
        if (set) {
            chart.setData(set.points, set.isUp);
        }
    });
});
