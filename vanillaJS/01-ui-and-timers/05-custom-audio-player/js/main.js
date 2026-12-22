import { tracks } from './data.js';
import { formatTime, loadData, saveState } from './utils.js';

const audio = document.getElementById('default_player');

const vinylCover = document.querySelector('.vinyl_cover');

const trackTitle = document.querySelector('.title');
const trackAuthor = document.querySelector('.author');

const currentTime = document.querySelector('.current_time');
const totalTime = document.querySelector('.total_time');

const trackProgressBar = document.querySelector('.progress_bar');
const trackProgressBarLine = document.querySelector('.progress_bar .line');

const unmuteBtn = document.querySelector('.unmute');
const volumeBar = document.querySelector('.volume_progress_bar');
const volumeLine = document.querySelector('.volume_progress_bar .line');
const volumeText = document.querySelector('.volume_progress_text');

const uiPlaylist = document.querySelector('.ui_playlist');
const playlistToggleBtn = document.querySelector('.chevron_down_btn');
const playlistCounts = document.querySelector('.playlist_counts');
const playlistList = document.getElementById('playlist');

const playBtn = document.querySelector('.play');
const prevBtn = document.querySelector('.prev_track');
const nextBtn = document.querySelector('.next_track');

const STORAGE_KEY = 'vinyl_player_state';

const state = {
    tracks: tracks,
    currentTrackIndex: 0,
    isPlaying: false,
    volume: 0.5,
};

const renderPlaylist = () => {
    playlistList.textContent = '';
    playlistCounts.textContent = `Плейлист (${state.tracks.length})`;

    state.tracks.forEach((track, index) => {
        const li = document.createElement('li');
        li.classList.add('track_card');
        li.dataset.index = index;

        if (index === state.currentTrackIndex) {
        li.classList.add('active');
        }

        const numSpan = document.createElement('span');
        numSpan.classList.add('track_card_number');
        numSpan.textContent = String(index + 1).padStart(2, '0');

        const titleH3 = document.createElement('h3');
        titleH3.classList.add('track_card_title');
        titleH3.textContent = track.title;

        const authorSpan = document.createElement('span');
        authorSpan.classList.add('track_card_duration');
        authorSpan.textContent = track.author;

        li.append(numSpan, titleH3, authorSpan);
        playlistList.appendChild(li);
    });
};

const savePlayerProgress = () => {
    saveState(STORAGE_KEY, {
        currentTrackIndex: state.currentTrackIndex,
        volume: state.volume,
        currentTime: audio.currentTime,
    });
};

const loadTrack = (index) => {
    const track = state.tracks[index];

    audio.src = track.src;
    vinylCover.src = track.cover;

    trackTitle.textContent = track.title;
    trackAuthor.textContent = track.author;
    trackProgressBarLine.style.width = '0%';
    currentTime.textContent = '00:00';

    renderPlaylist();
};

const playTrack = () => {
    state.isPlaying = true;

    playBtn.classList.add('is-playing');
    vinylCover.classList.add('is-playing');

    audio.play().catch((error) => console.error(error));
};

const pauseTrack = () => {
    state.isPlaying = false;

    playBtn.classList.remove('is-playing');
    vinylCover.classList.remove('is-playing');

    audio.pause();
    savePlayerProgress();
};

const nextTrack = () => {
    state.currentTrackIndex++;
    if (state.currentTrackIndex >= state.tracks.length) {
        state.currentTrackIndex = 0;
    }
    loadTrack(state.currentTrackIndex);
    playTrack();
    savePlayerProgress();
};

const prevTrack = () => {
    state.currentTrackIndex--;
    if (state.currentTrackIndex < 0) {
        state.currentTrackIndex = state.tracks.length - 1;
    }
    loadTrack(state.currentTrackIndex);
    playTrack();
    savePlayerProgress();
};

const updateVolumeUI = (vol) => {
    const clampedVol = Math.max(0, Math.min(1, vol));
    state.volume = clampedVol;
    audio.volume = clampedVol;
  volumeLine.style.width = `${clampedVol * 100}%`;
  volumeText.textContent = `${Math.round(clampedVol * 100)}%`;
};

const initPlayer = () => {
    const saved = loadData(STORAGE_KEY);

    if (saved) {
        if (typeof saved.currentTrackIndex === 'number' && state.tracks[saved.currentTrackIndex]) {
        state.currentTrackIndex = saved.currentTrackIndex;
        }
        if (typeof saved.volume === 'number') {
        state.volume = saved.volume;
        }
    }

    updateVolumeUI(state.volume);
    loadTrack(state.currentTrackIndex);

    if (saved && typeof saved.currentTime === 'number' && saved.currentTime > 0) {
        audio.addEventListener(
        'loadedmetadata',
        () => {
            audio.currentTime = saved.currentTime;
        },
        { once: true }
        );
    }
};

// Слушатели событий интерфейса
playBtn.addEventListener('click', () => {
    if (!state.isPlaying) {
        playTrack();
    } else {
        pauseTrack();
    }
});

nextBtn.addEventListener('click', nextTrack);
prevBtn.addEventListener('click', prevTrack);

trackProgressBar.addEventListener('click', (e) => {
    if (!isNaN(audio.duration)) {
        const clickRatio = e.offsetX / trackProgressBar.clientWidth;
        audio.currentTime = clickRatio * audio.duration;
    }
});

volumeBar.addEventListener('click', (e) => {
    const clickRatio = e.offsetX / volumeBar.clientWidth;
    updateVolumeUI(clickRatio);

    if (audio.muted && clickRatio > 0) {
        audio.muted = false;
        unmuteBtn.classList.remove('is-muted');
    }

    savePlayerProgress();
});

unmuteBtn.addEventListener('click', () => {
    audio.muted = !audio.muted;
    unmuteBtn.classList.toggle('is-muted', audio.muted);
});

playlistToggleBtn.addEventListener('click', () => {
    uiPlaylist.classList.toggle('is-open');
});

playlistList.addEventListener('click', (e) => {
    const card = e.target.closest('.track_card');
    if (!card) return;

    const clickedIndex = Number(card.dataset.index);
    if (clickedIndex === state.currentTrackIndex) {
        state.isPlaying ? pauseTrack() : playTrack();
    } else {
        state.currentTrackIndex = clickedIndex;
        loadTrack(state.currentTrackIndex);
        playTrack();
        savePlayerProgress();
    }
});

// Слушатели событий Media API и окна
audio.addEventListener('loadedmetadata', () => {
    totalTime.textContent = formatTime(audio.duration);
});

audio.addEventListener('timeupdate', () => {
    if (!isNaN(audio.duration)) {
        const progress = (audio.currentTime / audio.duration) * 100;
        trackProgressBarLine.style.width = `${progress}%`;
        currentTime.textContent = formatTime(audio.currentTime);
    }
});

audio.addEventListener('ended', nextTrack);

window.addEventListener('beforeunload', savePlayerProgress);

// Запуск плеера
initPlayer();


