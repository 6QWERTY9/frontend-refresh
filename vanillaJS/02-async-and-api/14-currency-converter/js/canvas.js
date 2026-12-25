/**@type {import('./types.js').InitRateChart} */
export const initRateChart = (config) => {
    const {
        canvas,
        tooltipEl,
        tooltipRateEl,
        tooltipDateEl,
        formatRate = (v) => v.toFixed(2)
    } = config || {};

    if (
        !(canvas instanceof HTMLCanvasElement) ||
        !(tooltipEl instanceof HTMLElement) ||
        !(tooltipRateEl instanceof HTMLElement) ||
        !(tooltipDateEl instanceof HTMLElement)
    ) {
        return { setData: () => {}, destroy: () => {} };
    }

    const PADDING = {
        top: 16,
        bottom: 28,
        right: 54,
        left: 10
    };

    const ctx = canvas.getContext('2d');

    if (!ctx) return { setData: () => {}, destroy: () => {} };

    let width = 0;
    let height = 0;

    /**@type {import('./types.js').RatePoint[]} */
    let points = [];
    let isUpTrend = true;

    let hoverIndex = -1;

    /**@type {import('./types.js').ScreenCoord[]} */
    let screenCoords = [];


    const resize = () => {
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();

        width = rect.width;
        height = rect.height;

        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);

        ctx.setTransform(dpr, 0,0, dpr, 0,0);
        draw();
    };

    const draw = () => {
        ctx.clearRect(0, 0, width, height);

        if (!points.length || width === 0 || height === 0) return;

        // Calculation of the working area and the range of values
        const plotW = width - PADDING.left - PADDING.right;
        const plotH =  height - PADDING.top - PADDING.bottom;

        const values = points.map((point) => point.rate);

        let minVal = Math.min(...values);
        let maxVal = Math.max(...values);

        if (minVal === maxVal) {
            minVal *= 0.995;
            maxVal *= 1.005
        } else {
            const margin = (maxVal - minVal) * 0.12;
            minVal -= margin;
            maxVal += margin;
        }

        //Layer 1 Horizontal grid and right Y-axis
        const gridSteps = 4;

        ctx.font = '11px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
        ctx.lineWidth = 1;
        ctx.fillStyle = '#9ca3af';
        for (let i = 0; i <= gridSteps; i++) {
            const ratio = i / gridSteps;

            const y = PADDING.top + ratio * plotH;

            const val = maxVal - ratio * (maxVal - minVal);

            ctx.beginPath();
            
            ctx.moveTo(PADDING.left, y);
            ctx.lineTo(PADDING.left + plotW, y);
            ctx.stroke();

            const label = formatRate(val);
            ctx.fillText(label, PADDING.left + plotW + 8, y)
        }


        // Converting data points to screen coordinates
        screenCoords = points.map((point, idx) => {
            const xRatio = points.length === 1 ? 0.5 : idx / (points.length - 1);
            const yRatio = (point.rate - minVal) / (maxVal - minVal);
            return {
                x: PADDING.left + xRatio * plotW,
                y: PADDING.top + plotH - yRatio * plotH,
                point
            }
        });
        
        
        //Layer 2 Bottom X-axis date
        const maxLabels = Math.min(7, points.length);

        ctx.fillStyle ='#9ca3af';
        ctx.textBaseline = 'top';

        for (let i = 0; i < maxLabels; i++) {
            const idx = maxLabels === 1 ? 0 : Math.round((i / (maxLabels - 1)) * (points.length - 1));

            const coord = screenCoords[idx];

            if (!coord) continue;

            ctx.textAlign = i === 0 ? 'left' : i === maxLabels - 1 ? 'right' : 'center';

            ctx.fillText(coord.point.label, coord.x, PADDING.top + plotH + 10);
        }


        // Layer 3 Vertical gradient fill below the graph
        const lineColor = isUpTrend ? '#22c55e' : '#ef4444';
        const gradTop = isUpTrend ? 'rgba(34, 197, 94, 0.22)' : 'rgba(239, 68, 68, 0.22)';
        const gradBottom = isUpTrend ? 'rgba(34, 197, 94, 0)' : 'rgba(239, 68, 68, 0)';

        const areaGrad = ctx.createLinearGradient(0, PADDING.top, 0, PADDING.top + plotH);
        areaGrad.addColorStop(0, gradTop);
        areaGrad.addColorStop(1, gradBottom);

        ctx.beginPath();

        ctx.moveTo(screenCoords[0].x, PADDING.top + plotH);
        screenCoords.forEach((coord) => ctx.lineTo(coord.x, coord.y));
        ctx.lineTo(screenCoords[screenCoords.length - 1].x, PADDING.top + plotH);
        ctx.closePath();
        ctx.fillStyle = areaGrad;
        ctx.fill();


        // Layer 4 — Quote Line
        ctx.strokeStyle = lineColor;
        ctx.lineWidth = 2.2;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';

        ctx.beginPath();

        screenCoords.forEach((coord, idx) => {
            if (idx === 0) {
                ctx.moveTo(coord.x, coord.y);
            } else {
                ctx.lineTo(coord.x, coord.y);
            }
        });

        ctx.stroke();

        // Layer 5 — Active Sight
        if (hoverIndex >= 0 && screenCoords[hoverIndex]) {
            const active = screenCoords[hoverIndex];

            ctx.save()
            ctx.setLineDash([4,4]);

            ctx.beginPath();
            ctx.lineWidth = 1;
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';

            ctx.moveTo(active.x, PADDING.top);
            ctx.lineTo(active.x, PADDING.top + plotH);
            
            ctx.stroke();
            ctx.restore();

            ctx.beginPath();
            ctx.arc(active.x, active.y, 4.5, 0, Math.PI * 2);
            
            ctx.fillStyle = lineColor;
            ctx.fill();
            
            ctx.strokeStyle = '#1b1c20';
            ctx.lineWidth = 2;
            ctx.stroke();
        }
    }

    /**
        * @param {MouseEvent} event 
    */
    const onMouseMove = (event) => {
        if (!screenCoords.length) return;

        const mouseX = event.clientX - canvas.getBoundingClientRect().left;

        let nearestIdx = 0;
        let minDist = Infinity;

        for (let i =0; i < screenCoords.length; i++) {
            const dist = Math.abs(screenCoords[i].x - mouseX);

            if (dist < minDist) {
                minDist = dist;
                nearestIdx = i;
            }
        }

        hoverIndex = nearestIdx;
        const target = screenCoords[nearestIdx];

        tooltipRateEl.textContent = formatRate(target.point.rate);
        tooltipDateEl.textContent = target.point.label;
        tooltipEl.hidden = false;

        const clampedX = Math.max(46, Math.min(width - 46, target.x));
        tooltipEl.style.left = `${clampedX}px`;
        tooltipEl.style.top = `${Math.max(38, target.y)}px`;

        draw();
    }

    const onMouseLeave = () => {
        hoverIndex = -1;
        tooltipEl.hidden = true;
        draw();
    }

    canvas.addEventListener('mousemove', onMouseMove);
    canvas.addEventListener('mouseleave', onMouseLeave);

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    resize();


    const setData = (newPoints, upTrend) => {
        points = newPoints || [];
        isUpTrend = upTrend;

        hoverIndex = -1;
        tooltipEl.hidden = true;

        draw();
    }

    const destroy = () => {
        canvas.removeEventListener('mousemove', onMouseMove);
        canvas.removeEventListener('mouseleave', onMouseLeave);

        resizeObserver.disconnect();
    }

    return {setData, destroy}
}