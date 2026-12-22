import { createToaster } from './toast.js';

const toaster = createToaster({
    position: 'bottom-right',
    maxToasts: 4,
    duration: 4000,
    variant: 'dark'
});

const controls = document.querySelector('.demo_panel');

controls?.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;

    const btn = event.target.closest('[data-action]');
    if (!btn) return;

    const action = btn.dataset.action;

    switch (action) {
        case 'neutral':
            toaster.show({
                title: 'Черновик сохранён',
                message: 'Изменения автоматически сохранены в локальное хранилище.'
            });
            break;

        case 'success':
            toaster.success('Ваш профиль успешно обновлён.', {
                title: 'Настройки применены'
            });
            break;

        case 'info':
            toaster.info('Версия 2.4 готова к установке.', {
                title: 'Доступно обновление'
            });
            break;

        case 'warning':
            toaster.warning('Некоторые данные могут загружаться с задержкой.', {
                title: 'Нестабильное соединение'
            });
            break;

        case 'error':
            toaster.error('Не удалось сохранить файл. Попробуйте ещё раз.', {
                title: 'Ошибка отправки'
            });
            break;

        case 'tinted':
            toaster.success('Полупрозрачная цветная заливка статуса.', {
                title: 'Режим Tinted',
                variant: 'tinted'
            });
            break;

        case 'snackbar':
            toaster.show({
                message: 'Сообщение перемещено в корзину',
                closable: false,
                actions: [
                    {
                        label: 'Undo',
                        onClick: () => {
                            toaster.info('Действие отменено, сообщение восстановлено.');
                        }
                    }
                ]
            });
            break;

        case 'sticky':
            toaster.warning('Это уведомление не закроется само, пока вы не нажмёте крестик.', {
                title: 'Липкий тост (duration: 0)',
                duration: 0
            });
            break;

        case 'clear':
            toaster.clearAll();
            break;
    }
});
