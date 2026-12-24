/* 1. PRECIPITATION CONFIGURATION */

/** @type {import('./types.js').PrecipConfigMap} */
const PRECIP_CONFIG = {
    'light-rain': { type: 'rain', count: 50, speedY: 9, windX: -1.5, length: 14, opacity: 0.45 },
    'heavy-rain': { type: 'rain', count: 115, speedY: 16, windX: -3.5, length: 22, opacity: 0.8 },
    'storm': { type: 'rain', count: 135, speedY: 18, windX: -4.5, length: 24, opacity: 0.85 },
    'light-snow': { type: 'snow', count: 45, speedY: 1.1, windX: 0.4, radius: 2.5, opacity: 0.75 },
    'heavy-snow': { type: 'snow', count: 100, speedY: 2.4, windX: 1.6, radius: 3.5, opacity: 0.92 }
};

/* 2. CLOUD SPRITE GENERATOR */

/**
    * Generates a soft, multi-layered offscreen cloud sprite without hard edges
    * @param {number} w
    * @param {number} h
    * @param {boolean} isDark
    * @param {number} [variant=0]
    * @returns {HTMLCanvasElement}
*/
const createSoftCloudSprite = (w, h, isDark, variant = 0) => {
    const offCanvas = document.createElement('canvas');
    offCanvas.width = w;
    offCanvas.height = h;
    const oCtx = offCanvas.getContext('2d');
    if (!oCtx) return offCanvas;

    const cx = w * 0.5;
    const cy = h * 0.58;

    // Base shadow layer forming the flat cloud bottom
    oCtx.save();
    oCtx.filter = 'blur(12px)';
    const baseBlobs = [
        { dx: -w * 0.24, dy: 4, rx: w * 0.22, ry: h * 0.22 },
        { dx: 0, dy: 6, rx: w * 0.28, ry: h * 0.24 },
        { dx: w * 0.24, dy: 4, rx: w * 0.22, ry: h * 0.21 }
    ];

    baseBlobs.forEach((b) => {
        oCtx.fillStyle = isDark ? 'rgba(15, 23, 42, 0.52)' : 'rgba(148, 163, 184, 0.28)';
        oCtx.beginPath();
        oCtx.ellipse(cx + b.dx, cy + b.dy, b.rx, b.ry, 0, 0, Math.PI * 2);
        oCtx.fill();
    });
    oCtx.restore();

    // Main volumetric cloud body
    oCtx.save();
    oCtx.filter = 'blur(9px)';
    const midBlobs = variant % 2 === 0
        ? [
            { dx: -w * 0.18, dy: -4, r: h * 0.32 },
            { dx: -w * 0.03, dy: -10, r: h * 0.38 },
            { dx: w * 0.14, dy: -5, r: h * 0.34 },
            { dx: w * 0.26, dy: 0, r: h * 0.25 }
        ]
        : [
            { dx: -w * 0.25, dy: 0, r: h * 0.26 },
            { dx: -w * 0.11, dy: -8, r: h * 0.35 },
            { dx: w * 0.06, dy: -11, r: h * 0.39 },
            { dx: w * 0.21, dy: -3, r: h * 0.30 }
        ];

    midBlobs.forEach((b) => {
        const grad = oCtx.createRadialGradient(
            cx + b.dx,
            cy + b.dy - b.r * 0.35,
            b.r * 0.1,
            cx + b.dx,
            cy + b.dy,
            b.r
        );
        if (isDark) {
            grad.addColorStop(0, 'rgba(100, 116, 139, 0.65)');
            grad.addColorStop(0.6, 'rgba(51, 65, 85, 0.45)');
            grad.addColorStop(1, 'rgba(30, 41, 59, 0)');
        } else {
            grad.addColorStop(0, 'rgba(255, 255, 255, 0.72)');
            grad.addColorStop(0.6, 'rgba(241, 245, 249, 0.42)');
            grad.addColorStop(1, 'rgba(241, 245, 249, 0)');
        }
        oCtx.fillStyle = grad;
        oCtx.beginPath();
        oCtx.arc(cx + b.dx, cy + b.dy, b.r, 0, Math.PI * 2);
        oCtx.fill();
    });
    oCtx.restore();

    // Top highlight domes
    oCtx.save();
    oCtx.filter = 'blur(7px)';
    const topHighlights = [
        { dx: -w * 0.06, dy: -14, r: h * 0.24 },
        { dx: w * 0.09, dy: -12, r: h * 0.22 }
    ];
    topHighlights.forEach((b) => {
        oCtx.fillStyle = isDark ? 'rgba(148, 163, 184, 0.26)' : 'rgba(255, 255, 255, 0.48)';
        oCtx.beginPath();
        oCtx.arc(cx + b.dx, cy + b.dy, b.r, 0, Math.PI * 2);
        oCtx.fill();
    });
    oCtx.restore();

    return offCanvas;
};

/* 3. WEATHER SCENE CONTROLLER */

/** @type {import('./types.js').InitWeatherCanvas} */
export const initWeatherScene = (cardEl) => {
    const canvas = cardEl.querySelector('.scene__canvas');
    if (!(canvas instanceof HTMLCanvasElement)) return () => {};
    const ctx = canvas.getContext('2d');
    if (!ctx) return () => {};

    let width = 0;
    let height = 0;
    let metricBoxes = [];

    /** @type {import('./types.js').WeatherScene} */
    let weather = 'clear';
    /** @type {import('./types.js').TimeOfDay} */
    let timeOfDay = 'day';
    let isWindy = false;
    let sceneFade = 0;
    let rafId = null;

    const pointerOffset = { x: 0, y: 0 };

    const cloudSprites = {
        light: [
            createSoftCloudSprite(320, 140, false, 0),
            createSoftCloudSprite(350, 150, false, 1)
        ],
        dark: [
            createSoftCloudSprite(380, 160, true, 0),
            createSoftCloudSprite(410, 170, true, 1)
        ]
    };

    let stars = [];
    let shootingStars = [];
    let nextShootingStarTime = 0;

    let sunMotes = [];
    let clouds = [];
    let fogLayers = [];
    let windStreams = [];
    let windMotes = [];

    let particles = [];
    let splashes = [];
    let snowAccumulation = 0;

    const lightning = {
        active: false,
        cloudIndex: 0,
        alpha: 0,
        boltPoints: [],
        nextTime: 0
    };

    /* 3.1 Geometry & Bounds */

    const updateBounds = () => {
        const dpr = window.devicePixelRatio || 1;
        const cardRect = cardEl.getBoundingClientRect();
        width = cardRect.width;
        height = cardRect.height;

        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const cards = cardEl.querySelectorAll('.metric_card');
        metricBoxes = Array.from(cards).map((el) => {
            const r = el.getBoundingClientRect();
            return {
                left: r.left - cardRect.left,
                right: r.right - cardRect.left,
                top: r.top - cardRect.top,
                width: r.width
            };
        });
    };

    /* 3.2 Layer Generators */

    const initStars = (count = 24) => {
        stars = Array.from({ length: count }, () => ({
            x: Math.random() * width,
            y: Math.random() * (height * 0.45),
            r: 0.7 + Math.random() * 1.3,
            phase: Math.random() * Math.PI * 2,
            speed: 0.015 + Math.random() * 0.02
        }));
    };

    const spawnShootingStar = () => {
        shootingStars.push({
            x: width * (0.2 + Math.random() * 0.65),
            y: 12 + Math.random() * 45,
            vx: -(6 + Math.random() * 4),
            vy: 2.5 + Math.random() * 2,
            len: 55 + Math.random() * 35,
            life: 1
        });
    };

    const initSunMotes = () => {
        sunMotes = Array.from({ length: 12 }, () => ({
            x: width - 25 - Math.random() * 190,
            y: 20 + Math.random() * 140,
            r: 0.8 + Math.random() * 1.4,
            speedY: -0.08 - Math.random() * 0.12,
            driftX: (Math.random() - 0.5) * 0.15,
            phase: Math.random() * Math.PI * 2,
            speedPhase: 0.02 + Math.random() * 0.02
        }));
    };

    const initClouds = (count, dark = false, overcast = false) => {
        const windMultiplier = isWindy ? 2.4 : 1;
        const sprites = dark ? cloudSprites.dark : cloudSprites.light;
        const maxBottomY = metricBoxes.length ? metricBoxes[0].top + 14 : height * 0.65;
        const isNight = timeOfDay === 'night';

        clouds = Array.from({ length: count }, (_, i) => {
            const sprite = sprites[i % sprites.length];
            const scale = overcast ? 0.9 + Math.random() * 0.35 : 0.75 + Math.random() * 0.3;
            const w = sprite.width * scale;
            const h = sprite.height * scale;

            const depth = i / Math.max(1, count - 1);
            const yPos = -18 + depth * (maxBottomY - h * 0.78);

            return {
                sprite,
                x: ((width + w * 0.5) / count) * i - w * 0.35 + (Math.random() - 0.5) * 25,
                y: yPos,
                w,
                h,
                speed: (0.09 + depth * 0.14) * (dark ? 1.4 : 1) * windMultiplier,
                alpha: dark
                    ? 0.85 + depth * 0.15
                    : (!isNight ? 0.72 + depth * 0.22 : 0.35 + depth * 0.15),
                dark
            };
        });
    };

    const initFog = () => {
        fogLayers = Array.from({ length: 6 }, (_, i) => ({
            x: Math.random() * width,
            y: height * (0.18 + i * 0.18),
            rx: width * 0.65,
            ry: 42 + Math.random() * 24,
            phase: i * 1.6,
            speed: 0.008 + Math.random() * 0.006
        }));
    };

    const initWind = () => {
        windStreams = Array.from({ length: 6 }, () => ({
            x: Math.random() * width,
            y: 25 + Math.random() * (height - 50),
            len: 70 + Math.random() * 90,
            speed: 4.5 + Math.random() * 3.5,
            amp: 4 + Math.random() * 6,
            phase: Math.random() * Math.PI * 2,
            alpha: 0.12 + Math.random() * 0.14
        }));

        windMotes = Array.from({ length: 8 }, () => ({
            x: Math.random() * width,
            y: 20 + Math.random() * (height - 40),
            r: 1.2 + Math.random() * 1.5,
            speed: 3.5 + Math.random() * 3,
            amp: 6 + Math.random() * 8,
            phase: Math.random() * Math.PI * 2
        }));
    };

    /**
     * @param {import('./types.js').PrecipConfig} config
     * @param {boolean} [randomY=false]
     */
    const createParticle = (config, randomY = false) => {
        const windBonus = isWindy ? 2.2 : 0;
        const spawnTop = config.type === 'rain' ? 35 + Math.random() * 45 : -20 - Math.random() * 30;
        return {
            x: Math.random() * (width + 80) - 40,
            y: randomY ? spawnTop + Math.random() * (height - spawnTop) : spawnTop,
            speedY: config.speedY * (0.85 + Math.random() * 0.3),
            windX: config.windX + windBonus,
            length: config.type === 'rain' ? config.length * (0.8 + Math.random() * 0.4) : 0,
            radius: config.type === 'snow' ? config.radius * (0.7 + Math.random() * 0.6) : 0,
            phase: Math.random() * Math.PI * 2,
            opacity: config.opacity * (0.75 + Math.random() * 0.25),
            canHitCard: Math.random() < 0.45
        };
    };

    const spawnSplash = (x, y) => {
        for (let i = 0; i < 3; i++) {
            splashes.push({
                x,
                y,
                vx: (Math.random() - 0.5) * 2.4,
                vy: -(1.2 + Math.random() * 1.8),
                life: 1
            });
        }
    };

    const triggerLightning = (now) => {
        if (!clouds.length) return;
        const idx = Math.floor(Math.random() * clouds.length);
        const sourceCloud = clouds[idx];
        const startX = sourceCloud.x + sourceCloud.w * 0.5;
        const startY = sourceCloud.y + sourceCloud.h * 0.65;

        const points = [{ x: startX, y: startY }];
        let currX = startX;
        let currY = startY;
        const targetY = height * (0.62 + Math.random() * 0.22);

        while (currY < targetY) {
            currX += (Math.random() - 0.5) * 28;
            currY += 14 + Math.random() * 16;
            points.push({ x: currX, y: currY });
        }

        lightning.active = true;
        lightning.cloudIndex = idx;
        lightning.alpha = 0.95;
        lightning.boltPoints = points;
        lightning.nextTime = now + 2500 + Math.random() * 4500;

        setTimeout(() => {
            if (weather === 'storm') {
                lightning.alpha = 0.85;
            }
        }, 130);
    };

    /* 3.3 Scene Synchronization */

    const syncScene = () => {
        weather = /** @type {import('./types.js').WeatherScene} */ (cardEl.dataset.weather || 'clear');
        timeOfDay = /** @type {import('./types.js').TimeOfDay} */ (cardEl.dataset.time || 'day');
        isWindy = cardEl.dataset.windy === '1';

        const isNight = timeOfDay === 'night';

        sceneFade = 0;

        particles = [];
        splashes = [];
        clouds = [];
        stars = [];
        shootingStars = [];
        sunMotes = [];
        fogLayers = [];
        windStreams = [];
        windMotes = [];
        snowAccumulation = 0;
        lightning.active = false;
        lightning.alpha = 0;

        const now = performance.now();

        if (isNight && (weather === 'clear' || weather === 'cloudy')) {
            initStars(24);
            if (weather === 'clear') {
                nextShootingStarTime = now + 4000 + Math.random() * 5000;
            }
        } else if (timeOfDay === 'evening' && weather === 'clear') {
            initStars(9);
        }

        if (weather === 'clear' && !isNight) {
            initSunMotes();
            initClouds(2, false, false);
        } else if (weather === 'cloudy') {
            initClouds(6, false, false);
        } else if (weather === 'light-rain' || weather === 'heavy-rain' || weather === 'storm') {
            initClouds(7, true, true);
        } else if (weather === 'light-snow' || weather === 'heavy-snow') {
            initClouds(6, false, true);
        }

        if (weather === 'fog') {
            initFog();
        }

        if (isWindy) {
            initWind();
        }

        const precip = PRECIP_CONFIG[weather];
        if (precip) {
            particles = Array.from({ length: precip.count }, () => createParticle(precip, true));
        }

        if (weather === 'storm') {
            lightning.nextTime = now + 1500 + Math.random() * 2500;
        }
    };

    /* 3.4 Rendering Layers */

    const drawStars = (opacityMultiplier = 1) => {
        stars.forEach((star) => {
            star.phase += star.speed;
            const alpha = (0.3 + (Math.sin(star.phase) + 1) * 0.35) * opacityMultiplier;
            ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
            ctx.beginPath();
            ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
            ctx.fill();
        });
    };

    const drawSun = (time) => {
        const cx = width - 48;
        const cy = timeOfDay === 'evening' ? 68 : timeOfDay === 'morning' ? 54 : 42;

        const isEvening = timeOfDay === 'evening';
        const isMorning = timeOfDay === 'morning';

        const cycle = (time % 4000) / 4000;
        const breath = Math.sin(cycle * Math.PI);
        const pulseOuter = 1 + breath * 0.08;
        const pulseInner = 1 + breath * 0.05;

        const rays = [
            { angle: Math.PI * 0.78, spread: 0.14, len: 260, speed: 0.0011, offset: 0 },
            { angle: Math.PI * 0.88, spread: 0.11, len: 220, speed: 0.0015, offset: 2.1 },
            { angle: Math.PI * 0.68, spread: 0.10, len: 200, speed: 0.0009, offset: 4.2 }
        ];

        const rayColor = isEvening ? '253, 186, 116' : '254, 249, 195';

        rays.forEach(({ angle, spread, len, speed, offset }) => {
            const rayAlpha = (isEvening ? 0.02 : 0.03) + (Math.sin(time * speed + offset) + 1) * 0.025;
            const rayGrad = ctx.createLinearGradient(
                cx,
                cy,
                cx + Math.cos(angle) * len,
                cy + Math.sin(angle) * len
            );
            rayGrad.addColorStop(0, `rgba(${rayColor}, ${rayAlpha})`);
            rayGrad.addColorStop(1, `rgba(${rayColor}, 0)`);

            ctx.fillStyle = rayGrad;
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(cx + Math.cos(angle - spread) * len, cy + Math.sin(angle - spread) * len);
            ctx.lineTo(cx + Math.cos(angle + spread) * len, cy + Math.sin(angle + spread) * len);
            ctx.closePath();
            ctx.fill();
        });

        const outerRadius = (isEvening ? 165 : 155) * pulseOuter;
        const outerGlow = ctx.createRadialGradient(cx, cy, 18, cx, cy, outerRadius);

        if (isEvening) {
            outerGlow.addColorStop(0, 'rgba(253, 186, 116, 0.52)');
            outerGlow.addColorStop(0.35, 'rgba(245, 158, 11, 0.24)');
            outerGlow.addColorStop(0.7, 'rgba(217, 119, 6, 0.08)');
            outerGlow.addColorStop(1, 'rgba(217, 119, 6, 0)');
        } else if (isMorning) {
            outerGlow.addColorStop(0, 'rgba(254, 215, 170, 0.50)');
            outerGlow.addColorStop(0.35, 'rgba(253, 224, 71, 0.24)');
            outerGlow.addColorStop(0.7, 'rgba(251, 191, 36, 0.08)');
            outerGlow.addColorStop(1, 'rgba(251, 191, 36, 0)');
        } else {
            outerGlow.addColorStop(0, 'rgba(253, 224, 71, 0.55)');
            outerGlow.addColorStop(0.35, 'rgba(251, 191, 36, 0.28)');
            outerGlow.addColorStop(0.7, 'rgba(245, 158, 11, 0.09)');
            outerGlow.addColorStop(1, 'rgba(245, 158, 11, 0)');
        }

        ctx.fillStyle = outerGlow;
        ctx.beginPath();
        ctx.arc(cx, cy, outerRadius, 0, Math.PI * 2);
        ctx.fill();

        const waveRadius = 20 + cycle * 90;
        const waveAlpha = (1 - cycle) * 0.16;

        ctx.strokeStyle = isEvening
            ? `rgba(253, 186, 116, ${waveAlpha})`
            : `rgba(254, 240, 138, ${waveAlpha})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(cx, cy, waveRadius, 0, Math.PI * 2);
        ctx.stroke();

        const innerGlow = ctx.createRadialGradient(cx, cy, 14, cx, cy, 54 * pulseInner);
        if (isEvening) {
            innerGlow.addColorStop(0, 'rgba(255, 237, 213, 0.92)');
            innerGlow.addColorStop(0.45, 'rgba(251, 146, 60, 0.52)');
            innerGlow.addColorStop(1, 'rgba(249, 115, 22, 0)');
        } else {
            innerGlow.addColorStop(0, 'rgba(254, 249, 195, 0.9)');
            innerGlow.addColorStop(0.45, 'rgba(253, 224, 71, 0.5)');
            innerGlow.addColorStop(1, 'rgba(251, 191, 36, 0)');
        }

        ctx.fillStyle = innerGlow;
        ctx.beginPath();
        ctx.arc(cx, cy, 54 * pulseInner, 0, Math.PI * 2);
        ctx.fill();

        const diskGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 22);
        if (isEvening) {
            diskGrad.addColorStop(0, '#fff7ed');
            diskGrad.addColorStop(0.65, '#fb923c');
            diskGrad.addColorStop(1, 'rgba(251, 146, 60, 0)');
        } else if (isMorning) {
            diskGrad.addColorStop(0, '#fffbeb');
            diskGrad.addColorStop(0.65, '#fcd34d');
            diskGrad.addColorStop(1, 'rgba(252, 211, 77, 0)');
        } else {
            diskGrad.addColorStop(0, '#fefce8');
            diskGrad.addColorStop(0.65, '#fde047');
            diskGrad.addColorStop(1, 'rgba(253, 224, 71, 0)');
        }

        ctx.save();
        ctx.shadowColor = isEvening ? 'rgba(251, 146, 60, 0.85)' : 'rgba(253, 224, 71, 0.85)';
        ctx.shadowBlur = 24 * pulseInner;
        ctx.fillStyle = diskGrad;
        ctx.beginPath();
        ctx.arc(cx, cy, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        sunMotes.forEach((mote) => {
            mote.y += mote.speedY;
            mote.x += mote.driftX + Math.sin(mote.phase) * 0.08;
            mote.phase += mote.speedPhase;

            if (mote.y < 10) {
                mote.y = 155;
                mote.x = width - 25 - Math.random() * 190;
            }

            const moteAlpha = 0.25 + (Math.sin(mote.phase) + 1) * 0.25;
            ctx.fillStyle = `rgba(${rayColor}, ${moteAlpha})`;
            ctx.beginPath();
            ctx.arc(mote.x, mote.y, mote.r, 0, Math.PI * 2);
            ctx.fill();
        });

        const flareAlpha = 0.04 + breath * 0.05;
        const flares = [
            { dist: 58, r: 9, alpha: flareAlpha, factor: 0.6 },
            { dist: 88, r: 5, alpha: flareAlpha * 0.8, factor: 1.0 },
            { dist: 122, r: 14, alpha: flareAlpha * 0.5, factor: 1.4 }
        ];

        flares.forEach(({ dist, r, alpha, factor }) => {
            const fx = cx - dist * 0.85 - pointerOffset.x * factor;
            const fy = cy + dist * 0.45 - pointerOffset.y * factor;
            ctx.fillStyle = `rgba(${rayColor}, ${alpha})`;
            ctx.beginPath();
            ctx.arc(fx, fy, r, 0, Math.PI * 2);
            ctx.fill();
        });
    };

    const drawMoonAndStars = (time) => {
        drawStars(1);

        if (weather === 'clear' && time > nextShootingStarTime) {
            spawnShootingStar();
            nextShootingStarTime = time + 6000 + Math.random() * 5000;
        }

        for (let i = shootingStars.length - 1; i >= 0; i--) {
            const s = shootingStars[i];
            s.x += s.vx;
            s.y += s.vy;
            s.life -= 0.025;

            if (s.life <= 0) {
                shootingStars.splice(i, 1);
                continue;
            }

            const tailX = s.x - s.vx * (s.len / 8);
            const tailY = s.y - s.vy * (s.len / 8);
            const grad = ctx.createLinearGradient(s.x, s.y, tailX, tailY);
            grad.addColorStop(0, `rgba(255, 255, 255, ${s.life * 0.9})`);
            grad.addColorStop(1, 'rgba(186, 230, 253, 0)');

            ctx.strokeStyle = grad;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(s.x, s.y);
            ctx.lineTo(tailX, tailY);
            ctx.stroke();
        }

        if (weather === 'clear') {
            const mx = width - 48;
            const my = 42;
            const r = 19;
            const shimmer = 1 + Math.sin(time * 0.0012) * 0.03;

            const halo = ctx.createRadialGradient(mx, my, 10, mx, my, 95 * shimmer);
            halo.addColorStop(0, 'rgba(186, 230, 253, 0.34)');
            halo.addColorStop(0.5, 'rgba(125, 211, 252, 0.1)');
            halo.addColorStop(1, 'rgba(125, 211, 252, 0)');

            ctx.fillStyle = halo;
            ctx.beginPath();
            ctx.arc(mx, my, 95 * shimmer, 0, Math.PI * 2);
            ctx.fill();

            ctx.save();
            const moonGrad = ctx.createRadialGradient(mx - 6, my - 6, 2, mx, my, r);
            moonGrad.addColorStop(0, '#ffffff');
            moonGrad.addColorStop(0.6, '#e0f2fe');
            moonGrad.addColorStop(1, '#94a3b8');

            ctx.shadowColor = 'rgba(186, 230, 253, 0.65)';
            ctx.shadowBlur = 18;
            ctx.fillStyle = moonGrad;
            ctx.beginPath();
            ctx.arc(mx, my, r, 0, Math.PI * 2);
            ctx.fill();

            ctx.clip();
            ctx.shadowBlur = 0;

            const craters = [
                { dx: -5, dy: -4, cr: 4.5, a: 0.14 },
                { dx: 3, dy: -7, cr: 2.5, a: 0.16 },
                { dx: 2, dy: 4, cr: 5.0, a: 0.13 },
                { dx: -8, dy: 4, cr: 2.3, a: 0.15 },
                { dx: 7, dy: 1, cr: 2.8, a: 0.14 },
                { dx: -1, dy: 9, cr: 2.0, a: 0.12 }
            ];
            craters.forEach(({ dx, dy, cr, a }) => {
                ctx.fillStyle = `rgba(71, 85, 105, ${a})`;
                ctx.beginPath();
                ctx.arc(mx + dx, my + dy, cr, 0, Math.PI * 2);
                ctx.fill();
            });

            const shadowGrad = ctx.createRadialGradient(mx - 7, my - 7, r * 0.55, mx, my, r * 1.15);
            shadowGrad.addColorStop(0, 'rgba(15, 23, 42, 0)');
            shadowGrad.addColorStop(1, 'rgba(15, 23, 42, 0.42)');
            ctx.fillStyle = shadowGrad;
            ctx.fillRect(mx - r, my - r, r * 2, r * 2);

            ctx.restore();
        }
    };

    const drawCloudsAndStorm = (time) => {
        if (weather === 'storm' && time > lightning.nextTime) {
            triggerLightning(time);
        }

        if (weather === 'light-rain' || weather === 'heavy-rain' || weather === 'storm') {
            const skyVeil = ctx.createLinearGradient(0, 0, 0, height * 0.65);
            skyVeil.addColorStop(0, 'rgba(15, 23, 42, 0.45)');
            skyVeil.addColorStop(0.65, 'rgba(30, 41, 59, 0.2)');
            skyVeil.addColorStop(1, 'rgba(30, 41, 59, 0)');
            ctx.fillStyle = skyVeil;
            ctx.fillRect(0, 0, width, height * 0.65);
        }

        clouds.forEach((cloud, index) => {
            cloud.x += cloud.speed;
            if (cloud.x > width + 30) {
                cloud.x = -cloud.w - 20;
            }

            const isFlashing = lightning.active && lightning.cloudIndex === index && lightning.alpha > 0.05;

            ctx.save();
            ctx.globalAlpha = sceneFade * cloud.alpha;
            ctx.drawImage(cloud.sprite, cloud.x, cloud.y, cloud.w, cloud.h);

            if (isFlashing) {
                const flashX = cloud.x + cloud.w * 0.5;
                const flashY = cloud.y + cloud.h * 0.55;
                const flashGrad = ctx.createRadialGradient(flashX, flashY, 10, flashX, flashY, cloud.w * 0.45);
                flashGrad.addColorStop(0, `rgba(224, 242, 254, ${lightning.alpha * 0.75})`);
                flashGrad.addColorStop(0.5, `rgba(125, 211, 252, ${lightning.alpha * 0.35})`);
                flashGrad.addColorStop(1, 'rgba(125, 211, 252, 0)');

                ctx.globalAlpha = sceneFade;
                ctx.fillStyle = flashGrad;
                ctx.beginPath();
                ctx.arc(flashX, flashY, cloud.w * 0.45, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();
        });

        if (lightning.active && lightning.alpha > 0.01) {
            ctx.save();
            ctx.strokeStyle = `rgba(240, 249, 255, ${lightning.alpha})`;
            ctx.shadowColor = '#38bdf8';
            ctx.shadowBlur = 14;
            ctx.lineWidth = 1.8;

            ctx.beginPath();
            lightning.boltPoints.forEach((pt, idx) => {
                if (idx === 0) ctx.moveTo(pt.x, pt.y);
                else ctx.lineTo(pt.x, pt.y);
            });
            ctx.stroke();
            ctx.restore();

            lightning.alpha *= 0.86;
            if (lightning.alpha < 0.02) {
                lightning.active = false;
            }
        }
    };

    const drawFog = () => {
        fogLayers.forEach((layer) => {
            layer.phase += layer.speed;
            const offsetX = Math.sin(layer.phase) * 35;

            ctx.save();
            ctx.translate(layer.x + offsetX, layer.y);
            ctx.scale(1, layer.ry / layer.rx);

            const grad = ctx.createRadialGradient(0, 0, 10, 0, 0, layer.rx);
            grad.addColorStop(0, 'rgba(241, 245, 249, 0.24)');
            grad.addColorStop(0.6, 'rgba(226, 232, 240, 0.1)');
            grad.addColorStop(1, 'rgba(226, 232, 240, 0)');

            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(0, 0, layer.rx, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });
    };

    const drawWind = () => {
        windStreams.forEach((stream) => {
            stream.x += stream.speed;
            stream.phase += 0.06;

            if (stream.x - stream.len > width) {
                stream.x = -stream.len;
                stream.y = 25 + Math.random() * (height - 50);
            }

            const grad = ctx.createLinearGradient(stream.x - stream.len, stream.y, stream.x, stream.y);
            grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
            grad.addColorStop(0.5, `rgba(255, 255, 255, ${stream.alpha})`);
            grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

            ctx.strokeStyle = grad;
            ctx.lineWidth = 1.5;
            ctx.beginPath();

            for (let dx = 0; dx <= stream.len; dx += 12) {
                const px = stream.x - dx;
                const py = stream.y + Math.sin(stream.phase - dx * 0.04) * stream.amp;
                if (dx === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            }
            ctx.stroke();
        });

        const isCold = weather === 'light-snow' || weather === 'heavy-snow';
        windMotes.forEach((m) => {
            m.x += m.speed;
            m.phase += 0.07;
            if (m.x > width + 10) {
                m.x = -10;
                m.y = 20 + Math.random() * (height - 40);
            }

            const py = m.y + Math.sin(m.phase) * m.amp;
            ctx.fillStyle = isCold ? 'rgba(255, 255, 255, 0.55)' : 'rgba(254, 240, 138, 0.45)';
            ctx.beginPath();
            ctx.arc(m.x, py, m.r, 0, Math.PI * 2);
            ctx.fill();
        });
    };

    const drawPrecipitationAndSplashes = () => {
        const config = PRECIP_CONFIG[weather];
        if (!config) return;

        particles.forEach((p, idx) => {
            p.x += p.windX;
            p.y += p.speedY;

            if (config.type === 'snow') {
                p.phase += 0.03;
                p.x += Math.sin(p.phase) * 0.5;
            }

            if (config.type === 'rain' && p.canHitCard) {
                const hitBox = metricBoxes.find(
                    (box) => p.x >= box.left + 6 && p.x <= box.right - 6 && Math.abs(p.y - box.top) < p.speedY
                );
                if (hitBox) {
                    spawnSplash(p.x, hitBox.top);
                    particles[idx] = createParticle(config, false);
                    return;
                }
            }

            if (p.y > height) {
                if (config.type === 'rain' && Math.random() < 0.35) {
                    spawnSplash(p.x, height - 2);
                }
                particles[idx] = createParticle(config, false);
                return;
            }

            if (p.x > width + 40) p.x = -20;
            if (p.x < -40) p.x = width + 20;

            if (config.type === 'rain') {
                ctx.strokeStyle = `rgba(224, 242, 254, ${p.opacity})`;
                ctx.lineWidth = 1.2;
                ctx.beginPath();
                ctx.moveTo(p.x, p.y);
                ctx.lineTo(p.x - p.windX * 1.4, p.y - p.length);
                ctx.stroke();
            } else {
                ctx.fillStyle = `rgba(255, 255, 255, ${p.opacity})`;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                ctx.fill();
            }
        });

        for (let i = splashes.length - 1; i >= 0; i--) {
            const sp = splashes[i];
            sp.x += sp.vx;
            sp.y += sp.vy;
            sp.vy += 0.18;
            sp.life -= 0.06;

            if (sp.life <= 0) {
                splashes.splice(i, 1);
                continue;
            }

            ctx.fillStyle = `rgba(224, 242, 254, ${sp.life * 0.7})`;
            ctx.beginPath();
            ctx.arc(sp.x, sp.y, 1.2, 0, Math.PI * 2);
            ctx.fill();
        }

        if (weather === 'heavy-snow') {
            snowAccumulation = Math.min(1, snowAccumulation + 0.0014);
            if (snowAccumulation > 0.05) {
                metricBoxes.forEach((box) => {
                    const capHeight = 3.5 * snowAccumulation;
                    const grad = ctx.createLinearGradient(box.left, box.top - capHeight, box.left, box.top + 1);
                    grad.addColorStop(0, `rgba(255, 255, 255, ${0.55 * snowAccumulation})`);
                    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

                    ctx.fillStyle = grad;
                    ctx.beginPath();
                    ctx.roundRect(box.left + 8, box.top - capHeight + 1, box.width - 16, capHeight, 3);
                    ctx.fill();
                });
            }
        }
    };

    /* 3.5 Main Animation Loop */

    const render = (time) => {
        ctx.clearRect(0, 0, width, height);

        if (sceneFade < 1) {
            sceneFade = Math.min(1, sceneFade + 0.03);
        }

        ctx.save();
        ctx.globalAlpha = sceneFade;

        if (timeOfDay === 'evening' && weather === 'clear') {
            drawStars(0.45);
        }

        if (weather === 'clear' && timeOfDay !== 'night') {
            drawSun(time);
        } else if (timeOfDay === 'night' && (weather === 'clear' || weather === 'cloudy')) {
            drawMoonAndStars(time);
        }

        if (clouds.length) {
            drawCloudsAndStorm(time);
        }

        if (weather === 'fog') {
            drawFog();
        }

        if (isWindy) {
            drawWind();
        }

        if (PRECIP_CONFIG[weather]) {
            drawPrecipitationAndSplashes();
        }

        ctx.restore();
        rafId = requestAnimationFrame(render);
    };

    /* 3.6 Event Listeners & Initialization */

    const onMouseMove = (e) => {
        const rect = cardEl.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        pointerOffset.x = nx * 14;
        pointerOffset.y = ny * 10;
    };

    const onMouseLeave = () => {
        pointerOffset.x = 0;
        pointerOffset.y = 0;
    };

    cardEl.addEventListener('mousemove', onMouseMove);
    cardEl.addEventListener('mouseleave', onMouseLeave);

    const attrObserver = new MutationObserver(() => {
        updateBounds();
        syncScene();
    });
    attrObserver.observe(cardEl, {
        attributes: true,
        attributeFilter: ['data-weather', 'data-time', 'data-windy']
    });

    const resizeObserver = new ResizeObserver(() => {
        updateBounds();
    });
    resizeObserver.observe(cardEl);

    updateBounds();
    syncScene();
    rafId = requestAnimationFrame(render);

    return () => {
        if (rafId) cancelAnimationFrame(rafId);
        cardEl.removeEventListener('mousemove', onMouseMove);
        cardEl.removeEventListener('mouseleave', onMouseLeave);
        attrObserver.disconnect();
        resizeObserver.disconnect();
    };
};

