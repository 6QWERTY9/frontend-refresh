/** @type {import('./types.js').CreateFavoritesStore} */
export const createFavoritesStore = (storageKey = 'kinocatalog_favorites_v1') => {
    const loadInitialFavorites = () => {
        try {
            const raw = localStorage.getItem(storageKey);
            if (!raw) return new Map();

            const parsed = JSON.parse(raw);
            if (!Array.isArray(parsed)) return new Map();

            const validEntries = parsed
                .filter((item) => typeof item?.id === 'number')
                .map((item) => [item.id, item]);

            return new Map(validEntries);
        } catch (error) {
            console.warn('Не удалось прочитать избранное из localStorage:', error);
            localStorage.removeItem(storageKey);
            return new Map();
        }
    };

    const favoriteMovies = loadInitialFavorites();

    const save = () => {
        try {
            const saveData = [...favoriteMovies.values()];
            localStorage.setItem(storageKey, JSON.stringify(saveData));
        } catch (error) {
            console.error('Не удалось сохранить избранное:', error);
        }
    };

    const has = (id) => favoriteMovies.has(id);

    const toggle = (movie) => {
        if (!movie || typeof movie.id !== 'number') return false;

        const isAdded = !favoriteMovies.has(movie.id);

        if (isAdded) {
            favoriteMovies.set(movie.id, movie);
        } else {
            favoriteMovies.delete(movie.id);
        }

        save();
        return isAdded;
    };

    const getAll = () => [...favoriteMovies.values()].reverse();

    const count = () => favoriteMovies.size;

    return {
        has,
        toggle,
        getAll,
        count
    };
};
