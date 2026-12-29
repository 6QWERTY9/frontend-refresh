import { createAutocomplete } from './autocomplete.js';
import { createDropdown } from './dropdown.js';
import { createFavoritesStore } from './favoritesStore.js';
import { getPopularMovies, getMovieDetails, searchMovies } from './moviesApi.js';

const SORT_OPTIONS = [
    { value: 'default', label: 'По умолчанию' },
    { value: 'rating', label: 'По рейтингу' },
    { value: 'year', label: 'По новизне' }
];

const HEART_ICON_SVG =
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>';

const formatMovieCount = (count) => {
    const mod10 = count % 10;
    const mod100 = count % 100;

    if (mod10 === 1 && mod100 !== 11) {
        return `${count} фильм`;
    }

    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) {
        return `${count} фильма`;
    }

    return `${count} фильмов`;
};

/**
 * @template {HTMLElement} [T=HTMLElement]
 * @param {string} selector
 * @returns {T}
 */
const getEl = (selector) => {
    const el = document.querySelector(selector);
    if (!el) {
        throw new Error(`Не найден обязательный элемент в разметке: ${selector}`);
    }
    return /** @type {T} */ (el);
};

export const createMovieApp = async () => {
    const ui = {
        logoBtn: getEl('[data-role="logo"]'),
        searchContainer: getEl('[data-role="movie-search"]'),
        navTabs: /** @type {HTMLElement[]} */ ([...document.querySelectorAll('.nav_tab')]),
        favCountEl: getEl('[data-role="fav-count"]'),
        genresBar: getEl('.genres_bar'),
        genreChips: /** @type {HTMLElement[]} */ ([...document.querySelectorAll('.genre_chip')]),
        sectionTitleEl: getEl('[data-role="section-title"]'),
        sectionCountEl: getEl('[data-role="section-count"]'),
        sortContainer: getEl('[data-role="sort-dropdown"]'),
        statusEl: getEl('.catalog_status'),
        gridEl: getEl('[data-role="movies-grid"]'),
        sentinelEl: getEl('[data-role="scroll-sentinel"]'),
        modalEl: getEl('[data-role="movie-modal"]'),
        modalCloseBtn: getEl('[data-role="modal-close"]'),
        modalBodyEl: getEl('[data-role="modal-body"]')
    };

    const favorites = createFavoritesStore();

    let activeTab = window.location.hash === '#favorites' ? 'favorites' : 'catalog';
    let activeGenre = 'all';
    let sortMode = 'default';
    let searchQuery = '';
    let lastError = '';

    let currentPage = 1;
    let totalPages = 1;
    let isLoadingMore = false;

    /** @type {import('./types.js').MovieItem[]} */
    let catalogMovies = [];

    /** @type {import('./types.js').MovieItem | null} */
    let openedMovie = null;
    let requestId = 0;

    const setStatus = (message = '', isError = false) => {
        const text = String(message ?? '').trim();

        if (!text) {
            ui.statusEl.hidden = true;
            ui.statusEl.textContent = '';
            delete ui.statusEl.dataset.state;
            return;
        }

        ui.statusEl.hidden = false;
        ui.statusEl.textContent = text;
        ui.statusEl.dataset.state = isError ? 'error' : 'info';
    };

    const getVisibleMovies = () => {
        const source = activeTab === 'favorites' ? favorites.getAll() : catalogMovies;
        const targetGenre = activeGenre.toLowerCase();

        const filtered =
            targetGenre === 'all'
                ? [...source]
                : source.filter((movie) =>
                      movie.genres?.some((genre) => genre.toLowerCase().includes(targetGenre))
                  );

        if (sortMode === 'rating') {
            return filtered.sort((a, b) => (b.rating ?? -1) - (a.rating ?? -1));
        }

        if (sortMode === 'year') {
            return filtered.sort((a, b) => (b.year ?? 0) - (a.year ?? 0));
        }

        return filtered;
    };

    /**
        * @param {import('./types.js').MovieItem} movie
        * @returns {HTMLLIElement}
    */
    const createMovieCard = (movie) => {
        const li = document.createElement('li');
        li.className = 'movie_card';
        li.dataset.movieId = String(movie.id);

        const posterWrap = document.createElement('div');
        posterWrap.className = 'movie_card__poster_wrap';

        const img = document.createElement('img');
        img.className = 'movie_card__poster';
        img.src = movie.poster;
        img.alt = movie.title;
        img.loading = 'lazy';
        posterWrap.appendChild(img);

        if (movie.rating !== null) {
            const ratingBadge = document.createElement('span');
            ratingBadge.className = 'movie_card__rating';
            if (movie.rating < 7) {
                ratingBadge.classList.add('movie_card__rating--mid');
            }
            ratingBadge.textContent = movie.rating.toFixed(1);
            posterWrap.appendChild(ratingBadge);
        }

        const isFav = favorites.has(movie.id);
        const favBtn = document.createElement('button');
        favBtn.className = 'movie_card__fav';
        favBtn.type = 'button';
        favBtn.setAttribute('aria-pressed', String(isFav));
        favBtn.setAttribute(
            'aria-label',
            isFav ? 'Убрать из избранного' : 'Добавить в избранное'
        );
        favBtn.innerHTML = HEART_ICON_SVG;
        posterWrap.appendChild(favBtn);

        const titleEl = document.createElement('h2');
        titleEl.className = 'movie_card__title';
        titleEl.textContent = movie.title;

        const metaEl = document.createElement('p');
        metaEl.className = 'movie_card__meta';
        metaEl.textContent = [movie.year, movie.genres?.[0]].filter(Boolean).join(' · ');

        li.append(posterWrap, titleEl, metaEl);
        return li;
    };

    const renderView = () => {
        ui.navTabs.forEach((tab) => {
            tab.setAttribute('aria-pressed', String(tab.dataset.tab === activeTab));
        });

        ui.genreChips.forEach((chip) => {
            chip.setAttribute('aria-pressed', String(chip.dataset.genre === activeGenre));
        });

        const movies = getVisibleMovies();

        ui.favCountEl.textContent = String(favorites.count());
        ui.sectionCountEl.textContent = formatMovieCount(movies.length);

        if (activeTab === 'favorites') {
            ui.sectionTitleEl.textContent = 'Избранное';
        } else if (searchQuery) {
            ui.sectionTitleEl.textContent = `Результаты по запросу «${searchQuery}»`;
        } else {
            ui.sectionTitleEl.textContent = 'Популярные фильмы';
        }

        ui.gridEl.replaceChildren();

        if (movies.length === 0) {
            if (activeTab === 'favorites') {
                setStatus(
                    'В избранном пока пусто. Нажмите на сердечко на карточке фильма, чтобы сохранить его.'
                );
            } else if (lastError) {
                setStatus(lastError, true);
            } else {
                setStatus('По вашему запросу ничего не найдено.');
            }
            return;
        }

        setStatus('');

        const fragment = document.createDocumentFragment();
        movies.forEach((movie) => {
            fragment.appendChild(createMovieCard(movie));
        });

        ui.gridEl.appendChild(fragment);
    };

    /**
        * @param {import('./types.js').MovieItem} movie
    */
    const renderModalContent = (movie) => {
        ui.modalBodyEl.replaceChildren();

        const posterWrap = document.createElement('div');
        posterWrap.className = 'movie_modal__poster_wrap';

        const posterImg = document.createElement('img');
        posterImg.className = 'movie_modal__poster';
        posterImg.src = movie.poster;
        posterImg.alt = movie.title;
        posterWrap.appendChild(posterImg);

        const infoWrap = document.createElement('div');
        infoWrap.className = 'movie_modal__info';

        const titleEl = document.createElement('h2');
        titleEl.className = 'movie_modal__title';
        titleEl.textContent = movie.title;

        const subtitleEl = document.createElement('p');
        subtitleEl.className = 'movie_modal__subtitle';
        subtitleEl.textContent = [
            movie.originalTitle,
            movie.year,
            movie.duration ? `${movie.duration} мин` : '',
            movie.countries.join(', ')
        ]
            .filter(Boolean)
            .join(' · ');

        const badgesWrap = document.createElement('div');
        badgesWrap.className = 'movie_modal__badges';

        if (movie.rating !== null) {
            const ratingBadge = document.createElement('span');
            ratingBadge.className = 'movie_card__rating movie_card__rating--inline';
            if (movie.rating < 7) {
                ratingBadge.classList.add('movie_card__rating--mid');
            }
            ratingBadge.textContent = movie.rating.toFixed(1);
            badgesWrap.appendChild(ratingBadge);
        }

        movie.genres.forEach((genre) => {
            const tagEl = document.createElement('span');
            tagEl.className = 'movie_modal__tag';
            tagEl.textContent = genre;
            badgesWrap.appendChild(tagEl);
        });

        const descEl = document.createElement('p');
        descEl.className = 'movie_modal__desc';
        descEl.textContent = movie.description;

        const actionsWrap = document.createElement('div');
        actionsWrap.className = 'movie_modal__actions';

        const isFav = favorites.has(movie.id);
        const favBtn = document.createElement('button');
        favBtn.className = 'movie_modal__fav_btn';
        favBtn.type = 'button';
        favBtn.setAttribute('aria-pressed', String(isFav));
        favBtn.innerHTML = HEART_ICON_SVG;

        const favTextSpan = document.createElement('span');
        favTextSpan.textContent = isFav ? 'В избранном' : 'Добавить в избранное';
        favBtn.appendChild(favTextSpan);

        const kpLink = document.createElement('a');
        kpLink.className = 'movie_modal__link';
        kpLink.href = movie.webUrl;
        kpLink.target = '_blank';
        kpLink.rel = 'noopener noreferrer';
        kpLink.textContent = 'Смотреть на Кинопоиске ↗';

        actionsWrap.append(favBtn, kpLink);
        infoWrap.append(titleEl, subtitleEl, badgesWrap, descEl, actionsWrap);
        ui.modalBodyEl.append(posterWrap, infoWrap);
    };

    /**
        * @param {import('./types.js').MovieItem} movie
    */
    const openMovieModal = (movie) => {
        openedMovie = movie;
        renderModalContent(movie);

        if (!ui.modalEl.open) {
            ui.modalEl.showModal();
        }

        getMovieDetails(movie.id)
            .then((fullMovie) => {
                if (openedMovie?.id === movie.id && ui.modalEl.open) {
                    openedMovie = fullMovie;
                    renderModalContent(fullMovie);
                }
            })
            .catch(() => {});
    };

    const loadPopular = async () => {
        const currentReq = ++requestId;
        searchQuery = '';
        lastError = '';
        currentPage = 1;
        totalPages = 1;
        isLoadingMore = false;
        catalogMovies = [];

        ui.gridEl.replaceChildren();
        setStatus('Загрузка популярных фильмов...');

        try {
            const { items, totalPages: total } = await getPopularMovies(1);
            if (currentReq !== requestId) return;

            catalogMovies = items;
            totalPages = total;
            renderView();
        } catch (error) {
            if (currentReq !== requestId) return;

            lastError =
                error instanceof Error ? error.message : 'Не удалось загрузить популярные фильмы';
            setStatus(lastError, true);
        }
    };

    const runSearch = async (query) => {
        const trimmed = String(query ?? '').trim();

        if (!trimmed) {
            loadPopular();
            return;
        }

        const currentReq = ++requestId;
        activeTab = 'catalog';
        searchQuery = trimmed;
        lastError = '';
        currentPage = 1;
        totalPages = 1;
        isLoadingMore = false;
        catalogMovies = [];

        if (window.location.hash !== '#catalog') {
            window.location.hash = '#catalog';
        }

        ui.gridEl.replaceChildren();
        setStatus('Поиск фильмов...');

        try {
            const { items, totalPages: total } = await searchMovies(searchQuery, { page: 1 });
            if (currentReq !== requestId) return;

            catalogMovies = items;
            totalPages = total;
            renderView();
        } catch (error) {
            if (currentReq !== requestId) return;

            lastError = error instanceof Error ? error.message : 'Ошибка при поиске фильмов';
            setStatus(lastError, true);
        }
    };

    const loadNextPage = async () => {
        if (
            activeTab !== 'catalog' ||
            isLoadingMore ||
            catalogMovies.length === 0 ||
            currentPage >= totalPages
        ) {
            return;
        }
        
        const currentReq = requestId;
        const nextPage = currentPage + 1;
        isLoadingMore = true;

        try {
            const { items, totalPages: total } = searchQuery
                ? await searchMovies(searchQuery, { page: nextPage })
                : await getPopularMovies(nextPage);

            if (currentReq !== requestId) return;

            const existingIds = new Set(catalogMovies.map((m) => m.id));
            const uniqueNew = items.filter((m) => !existingIds.has(m.id));

            catalogMovies = [...catalogMovies, ...uniqueNew];
            currentPage = nextPage;
            totalPages = total;
            renderView();
        } catch (error) {
            console.warn('Не удалось подгрузить следующую страницу:', error);
        } finally {
            if (currentReq === requestId) {
                isLoadingMore = false;
            }
        }
    };

    const scrollObserver = new IntersectionObserver(
        (entries) => {
            if (entries[0]?.isIntersecting) {
                loadNextPage();
            }
        },
        { rootMargin: '320px' }
    );
    scrollObserver.observe(ui.sentinelEl);

    const searchAutocomplete = createAutocomplete({
        container: ui.searchContainer,
        placeholder: 'Фильмы, сериалы, жанры...',
        minChars: 2,
        onSearch: async (query) => {
            const { items } = await searchMovies(query, { page: 1 });
            return items.slice(0, 8).map((movie) => ({
                label: `${movie.title}${movie.year ? ` (${movie.year})` : ''}`,
                value: String(movie.id),
                movie
            }));
        },
        onSelect: (item) => {
            runSearch(item.movie.title);
            openMovieModal(item.movie);
        },
        onClear: () => {
            if (searchQuery) {
                loadPopular();
            }
        }
    });

    const sortDropdown = createDropdown(ui.sortContainer, {
        defaultValue: sortMode,
        options: SORT_OPTIONS,
        onChange: (selected) => {
            const option = Array.isArray(selected) ? selected[0] : selected;

            if (option?.value) {
                sortMode = option.value;
                renderView();
            }
        }
    });

    ui.logoBtn.addEventListener('click', () => {
        activeTab = 'catalog';
        activeGenre = 'all';
        sortMode = 'default';
        searchQuery = '';
        lastError = '';

        searchAutocomplete?.clear?.();
        sortDropdown?.setValue?.('default');

        if (window.location.hash !== '#catalog') {
            window.location.hash = '#catalog';
        }

        loadPopular();
    });

    ui.gridEl.addEventListener('click', (event) => {
        const target = event.target;
        if (!(target instanceof Element)) return;

        const card = target.closest('.movie_card');
        if (!(card instanceof HTMLElement)) return;

        const movieId = Number(card.dataset.movieId);
        if (!Number.isFinite(movieId) || movieId <= 0) return;

        const movie =
            catalogMovies.find((m) => m.id === movieId) ||
            favorites.getAll().find((m) => m.id === movieId);

        if (!movie) return;

        if (target.closest('.movie_card__fav')) {
            favorites.toggle(movie);
            renderView();
            return;
        }

        openMovieModal(movie);
    });

    ui.modalBodyEl.addEventListener('click', (event) => {
        const target = event.target;
        if (!(target instanceof Element)) return;

        if (target.closest('.movie_modal__fav_btn') && openedMovie) {
            favorites.toggle(openedMovie);
            renderModalContent(openedMovie);
            renderView();
        }
    });

    ui.modalCloseBtn.addEventListener('click', () => {
        ui.modalEl.close();
    });

    ui.modalEl.addEventListener('click', (event) => {
        if (event.target === ui.modalEl) {
            ui.modalEl.close();
        }
    });

    ui.modalEl.addEventListener('close', () => {
        openedMovie = null;
    });

    ui.navTabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            const nextTab = tab.dataset.tab;

            if (nextTab && nextTab !== activeTab) {
                window.location.hash = `#${nextTab}`;
            }
        });
    });

    window.addEventListener('hashchange', () => {
        activeTab = window.location.hash === '#favorites' ? 'favorites' : 'catalog';
        renderView();
    });

    ui.genresBar.addEventListener('click', (event) => {
        const target = event.target;
        if (!(target instanceof Element)) return;

        const chip = target.closest('.genre_chip');
        if (!(chip instanceof HTMLElement)) return;

        const nextGenre = chip.dataset.genre;
        if (nextGenre && nextGenre !== activeGenre) {
            activeGenre = nextGenre;
            renderView();
        }
    });

    // Стартовая инициализация при загрузке приложения
    ui.favCountEl.textContent = String(favorites.count());
    await loadPopular();
};

