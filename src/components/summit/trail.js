// the path to the summit, from 40, 300 to 262, 112 on the map
const curves = [
    [40, 300, 70, 296, 92, 284, 112, 262],
    [112, 262, 132, 240, 126, 214, 150, 196],
    [150, 196, 176, 176, 200, 190, 226, 176],
    [226, 176, 252, 162, 250, 136, 262, 112],
];

const points = [{ x: 40, y: 300, length: 0 }];

curves.forEach(([x0, y0, x1, y1, x2, y2, x3, y3]) => {
    for (let i = 1; i <= 24; i++) {
        const t = i / 24;
        const u = 1 - t;
        const x = u ** 3 * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t ** 3 * x3;
        const y = u ** 3 * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t ** 3 * y3;
        const last = points[points.length - 1];
        points.push({ x, y, length: last.length + Math.hypot(x - last.x, y - last.y) });
    }
});

const total = points[points.length - 1].length;

export const trailLength = total;

// the same points as lists, for the dot that walks
export const trailParts = points.map((point) => point.length / total);
export const trailX = points.map((point) => point.x);
export const trailY = points.map((point) => point.y);

// part 0 is the start and 1 is the summit
export function getPoint(part) {
    const length = part * total;
    const i = Math.max(1, points.findIndex((point) => point.length >= length - 0.001));
    const from = points[i - 1];
    const to = points[i];
    const t = (length - from.length) / (to.length - from.length);
    return { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t };
}

export function getPath(fromPart, toPart) {
    const between = points.filter(({ length }) => length > fromPart * total && length < toPart * total);
    const all = [getPoint(fromPart), ...between, getPoint(toPart)];
    return "M" + all.map(({ x, y }) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L");
}
