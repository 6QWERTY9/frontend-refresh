import { KINOPOISK_API_KEY } from './config.js';

const BASE_URL = 'https://kinopoiskapiunofficial.tech';

const API_ERRORS = {
    401: 'Неверный API-ключ Kinopoisk',
    402: 'Превышен дневной лимит запросов к API',
    404: 'Фильм или раздел не найден',
    429: 'Слишком много запросов, попробуйте позже'
};

/** @type {Map<number, Promise<{ items: import('./types.js').MovieItem[], totalPages: number }>>} */
const popularPagesCache = new Map();

/** @type {Map<number, import('./types.js').MovieItem>} */
const detailsCache = new Map();

const fetchKp = async (endpoint, { signal } = {}) => {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
        headers: {
            'X-API-KEY': KINOPOISK_API_KEY
        },
        signal
    });

    if (!response.ok) {
        const message = API_ERRORS[response.status] || `Ошибка Kinopoisk API: ${response.status}`;
        const error = new Error(message);
        error.status = response.status;
        throw error;
    }

    return response.json();
};

const parseRating = (rawRating) => {
    if (rawRating == null || String(rawRating).includes('%')) {
        return null;
    }

    const num = Number(rawRating);
    return Number.isFinite(num) && num > 0 ? Number(num.toFixed(1)) : null;
};

/** @type {import('./types.js').NormalizeMovie} */
export const normalizeMovie = (raw) => {
    const id = Number(raw?.kinopoiskId ?? raw?.filmId);
    const title = raw?.nameRu || raw?.nameEn || raw?.nameOriginal || 'Без названия';
    const originalTitle = raw?.nameOriginal || raw?.nameEn || '';

    const parsedYear = Number(raw?.year);
    const year = Number.isFinite(parsedYear) && parsedYear > 0 ? parsedYear : null;

    const rawRating = raw?.ratingKinopoisk ?? raw?.rating;
    const rating = parseRating(rawRating);

    const genres = Array.isArray(raw?.genres)
        ? raw.genres.map((item) => item?.genre).filter(Boolean)
        : [];

    const countries = Array.isArray(raw?.countries)
        ? raw.countries.map((item) => item?.country).filter(Boolean)
        : [];

    const duration =
        typeof raw?.filmLength === 'number' && raw.filmLength > 0 ? raw.filmLength : null;

    const description =
        raw?.description || raw?.shortDescription || 'Описание для этого фильма пока не добавлено.';

    const poster = raw?.posterUrlPreview || raw?.posterUrl || '';
    const webUrl = raw?.webUrl || `https://kinopoisk.ru{id}/`;

    return {
        id,
        title,
        originalTitle,
        year,
        rating,
        genres,
        countries,
        duration,
        description,
        poster,
        webUrl
    };
};

export const normalizeList = (items = []) => {
    if (!Array.isArray(items)) return [];

    return items
        .map(normalizeMovie)
        .filter(
            (movie) =>
                Number.isFinite(movie.id) &&
                movie.id > 0 &&
                Boolean(movie.poster) &&
                !movie.poster.includes('no-poster')
        );
};

export const getPopularMovies = (page = 1) => {
    const pageNum = Math.max(1, Number(page) || 1);

    if (popularPagesCache.has(pageNum)) {
        return popularPagesCache.get(pageNum);
    }

    const requestPromise = fetchKp(
        `/api/v2.2/films/collections?type=TOP_POPULAR_MOVIES&page=${pageNum}`
    )
        .then((data) => ({
            items: normalizeList(data?.items ?? []),
            totalPages: Math.max(1, Number(data?.totalPages) || 1)
        }))
        .catch((error) => {
            popularPagesCache.delete(pageNum);
            throw error;
        });

    popularPagesCache.set(pageNum, requestPromise);
    return requestPromise;
};

export const searchMovies = async (keyword, { page = 1, signal } = {}) => {
    const query = String(keyword ?? '').trim();

    if (query.length === 0) {
        return { items: [], totalPages: 1 };
    }

    const pageNum = Math.max(1, Number(page) || 1);

    const data = await fetchKp(
        `/api/v2.1/films/search-by-keyword?keyword=${encodeURIComponent(query)}&page=${pageNum}`,
        { signal }
    );

    return {
        items: normalizeList(data?.films ?? []),
        totalPages: Math.max(1, Number(data?.pagesCount) || 1)
    };
};

export const getMovieDetails = async (id, { signal } = {}) => {
    const movieId = Number(id);

    if (!Number.isFinite(movieId) || movieId <= 0) {
        throw new Error('Некорректный ID фильма');
    }

    if (detailsCache.has(movieId)) {
        return detailsCache.get(movieId);
    }

    const data = await fetchKp(`/api/v2.2/films/${movieId}`, { signal });
    const movie = normalizeMovie(data);

    detailsCache.set(movieId, movie);

    return movie;
};

