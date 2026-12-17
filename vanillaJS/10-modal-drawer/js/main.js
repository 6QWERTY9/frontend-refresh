import { createModalDrawer } from './model-drawer.js';

// 1. Собираем кастомный контент для центрального модального окна (Share project)
const shareContent = document.createElement('div');
shareContent.innerHTML = `
    <form class="share_modal__form">
        <input type="email" class="share_modal__input" aria-label="Email address" placeholder="Enter email...">
        <button type="submit" class="share_modal__submit">Invite</button>
    </form>
    <section class="share_modal__section">
        <h3 class="share_modal__section_title">People with access</h3>
        <ul class="share_modal__list">
            <li class="share_modal__item">
                <span class="share_modal__avatar" aria-hidden="true">AK</span>
                <div class="share_modal__info">
                    <span class="share_modal__name">Alexey Kovalenko</span>
                    <span class="share_modal__email">alexey@studio.dev</span>
                </div>
                <button type="button" class="role_select__trigger">Can edit</button>
            </li>
        </ul>
    </section>
`;

shareContent.querySelector('form')?.addEventListener('submit', (e) => {
    e.preventDefault();
});

const shareModal = createModalDrawer({
    title: 'Share project',
    content: shareContent,
    variant: 'modal',
    actions: [
        {
            label: 'Copy link',
            variant: 'secondary',
            onClick: () => console.log('Link copied!')
        },
        {
            label: 'Done',
            variant: 'primary',
            onClick: () => shareModal.close()
        }
    ]
});

// 2. Собираем контент для правой выезжающей шторки (Analytics Drawer)
const analyticsContent = document.createElement('div');
analyticsContent.classList.add('analytics_drawer__grid');
analyticsContent.innerHTML = `
    <div class="stat_card">
        <span class="stat_card__label">Total sessions</span>
        <span class="stat_card__value">1.6k</span>
        <div class="stat_card__bar"><div class="stat_card__fill" style="width: 78%"></div></div>
    </div>
    <div class="stat_card">
        <span class="stat_card__label">Individual visitors</span>
        <span class="stat_card__value">382</span>
        <div class="stat_card__bar"><div class="stat_card__fill" style="width: 54%"></div></div>
    </div>
    <div class="stat_card">
        <span class="stat_card__label">Avg. run / session</span>
        <span class="stat_card__value">12.04</span>
        <div class="stat_card__bar"><div class="stat_card__fill" style="width: 65%"></div></div>
    </div>
`;

const analyticsDrawer = createModalDrawer({
    title: 'Project Analytics',
    content: analyticsContent,
    variant: 'drawer',
    position: 'right',
    actions: [
        {
            label: 'Close panel',
            variant: 'primary',
            onClick: () => analyticsDrawer.close()
        }
    ]
});

// 3. Привязываем кнопки запуска на демо-странице
const [openModalBtn, openDrawerBtn] = document.querySelectorAll('.demo_btn');
openModalBtn?.addEventListener('click', () => shareModal.open());
openDrawerBtn?.addEventListener('click', () => analyticsDrawer.open());