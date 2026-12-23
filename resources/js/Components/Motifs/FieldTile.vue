<script>
// The hero picture: farm plots seen from above, with contour lines, a survey
// grid and a slow scan band, like a satellite tile. Decorative, except the
// readout, which gives the first hub's real coordinates.

const SIZE = 480;
const CELLS = 4;

// Small seeded random, so the plots come out the same on every visit.
function seeded(seed) {
    let a = seed;
    return () => {
        a |= 0; a = (a + 0x6D2B79F5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

// Ground colors for the plots and the row patterns laid over them.
const GROUNDS = ['#1E5A34', '#24663C', '#2F5F2A', '#3B5426', '#1A4A2C', '#2A6B45'];
const PATTERNS = 5;

export default {
    props: {
        hub: { type: Object, default: null },
    },

    created() {
        this.size = SIZE;
        // Pattern ids must be unique in the page.
        this.ns = `field-${this.$.uid}`;
    },

    computed: {
        plots() {
            const random = seeded(9);
            const step = SIZE / CELLS;
            // A grid of corners, nudged so the plots look surveyed, not drawn.
            const corner = [];
            for (let i = 0; i <= CELLS; i++) {
                corner[i] = [];
                for (let j = 0; j <= CELLS; j++) {
                    const edgeX = i === 0 || i === CELLS;
                    const edgeY = j === 0 || j === CELLS;
                    const jitter = () => (random() - 0.5) * step * 0.46;
                    corner[i][j] = [i * step + (edgeX ? 0 : jitter()), j * step + (edgeY ? 0 : jitter())];
                }
            }
            const plots = [];
            for (let i = 0; i < CELLS; i++) {
                for (let j = 0; j < CELLS; j++) {
                    const points = [corner[i][j], corner[i + 1][j], corner[i + 1][j + 1], corner[i][j + 1]]
                        .map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' ');
                    plots.push({
                        points,
                        ground: GROUNDS[Math.floor(random() * GROUNDS.length)],
                        pattern: `${this.ns}-p${Math.floor(random() * PATTERNS)}`,
                    });
                }
            }
            return plots;
        },

        contours() {
            const cx = 300;
            const cy = 170;
            return Array.from({ length: 7 }, (_, ring) => {
                const base = 26 + ring * 30;
                const points = Array.from({ length: 80 }, (__, k) => {
                    const t = (k / 80) * Math.PI * 2;
                    const r = base + Math.sin(3 * t + ring * 0.4) * (4 + ring * 1.5) + Math.sin(5 * t - ring * 0.3) * (2 + ring);
                    return `${(cx + Math.cos(t) * r * 1.25).toFixed(1)} ${(cy + Math.sin(t) * r).toFixed(1)}`;
                });
                return `M${points.join('L')}Z`;
            });
        },

        gridLines() {
            return Array.from({ length: 7 }, (_, i) => (i + 1) * (SIZE / 8));
        },

        latitude() {
            if (!this.hub) return '';
            return `${Math.abs(this.hub.lat).toFixed(4)}° ${this.hub.lat >= 0 ? 'N' : 'S'}`;
        },
        longitude() {
            if (!this.hub) return '';
            return `${Math.abs(this.hub.lng).toFixed(4)}° ${this.hub.lng >= 0 ? 'E' : 'W'}`;
        },
    },
};
</script>

<template>
    <div class="field-tile">
        <svg class="field-art" :viewBox="`0 0 ${size} ${size}`" aria-hidden="true" focusable="false">
            <defs>
                <pattern :id="`${ns}-p0`" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(12)">
                    <line x1="0" y1="0" x2="0" y2="7" stroke="#7FBE8A" stroke-opacity=".55" stroke-width="2.2" />
                </pattern>
                <pattern :id="`${ns}-p1`" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(64)">
                    <line x1="0" y1="0" x2="0" y2="9" stroke="#D9A62A" stroke-opacity=".5" stroke-width="2" />
                </pattern>
                <pattern :id="`${ns}-p2`" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)">
                    <line x1="0" y1="0" x2="0" y2="6" stroke="#7FBE8A" stroke-opacity=".42" stroke-width="1.8" />
                </pattern>
                <pattern :id="`${ns}-p3`" width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(20)">
                    <circle cx="5.5" cy="5.5" r="2" fill="#D9A62A" fill-opacity=".45" />
                </pattern>
                <pattern :id="`${ns}-p4`" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(90)">
                    <line x1="0" y1="0" x2="0" y2="12" stroke="#C5D3C6" stroke-opacity=".3" stroke-width="1.5" />
                </pattern>
                <linearGradient :id="`${ns}-scan`" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stop-color="#D9A62A" stop-opacity="0" />
                    <stop offset=".85" stop-color="#D9A62A" stop-opacity=".22" />
                    <stop offset="1" stop-color="#F4E6BF" stop-opacity=".55" />
                </linearGradient>
                <radialGradient :id="`${ns}-shade`" cx=".52" cy=".55" r=".75">
                    <stop offset=".55" stop-color="#0C2615" stop-opacity="0" />
                    <stop offset="1" stop-color="#0C2615" stop-opacity=".55" />
                </radialGradient>
            </defs>

            <rect :width="size" :height="size" fill="#12371F" />

            <!-- Plots: a ground color, its crop rows, and the bund around it. -->
            <g v-for="(plot, i) in plots" :key="i">
                <polygon :points="plot.points" :fill="plot.ground" />
                <polygon :points="plot.points" :fill="`url(#${plot.pattern})`" stroke="#F4F1E8" stroke-opacity=".22" stroke-width="1.5" />
            </g>

            <path v-for="(d, i) in contours" :key="`c${i}`" :d="d" fill="none" stroke="#F4F1E8"
                  :stroke-opacity="i % 3 === 2 ? .34 : .18" :stroke-width="i % 3 === 2 ? 1.6 : 1" />

            <g stroke="#D9A62A" stroke-opacity=".28" stroke-width="1">
                <line v-for="p in gridLines" :key="`v${p}`" :x1="p" y1="0" :x2="p" :y2="size" />
                <line v-for="p in gridLines" :key="`h${p}`" x1="0" :y1="p" :x2="size" :y2="p" />
            </g>

            <rect :width="size" :height="size" :fill="`url(#${ns}-shade)`" />

            <rect class="field-scan" x="0" y="-140" :width="size" height="140" :fill="`url(#${ns}-scan)`" />

            <!-- The hub: crosshair, ground ring and pin. -->
            <g transform="translate(240 262)">
                <circle r="46" fill="none" stroke="#D9A62A" stroke-width="1.5" stroke-dasharray="4 6" />
                <path d="M-64 0h22M42 0h22M0 -64v22M0 42v22" stroke="#D9A62A" stroke-width="1.5" />
                <ellipse class="field-pulse" cx="0" cy="0" rx="26" ry="10" fill="none" stroke="#F4E6BF" stroke-width="2" />
                <g transform="translate(-24 -61) scale(1.2)">
                    <path d="M20 1.5C9.8 1.5 1.5 9.6 1.5 19.6 1.5 33 20 50.5 20 50.5S38.5 33 38.5 19.6C38.5 9.6 30.2 1.5 20 1.5z"
                          fill="#F4F1E8" stroke="#12371F" stroke-width="2" />
                    <circle cx="20" cy="19.5" r="10.5" fill="#D9A62A" />
                    <path d="M14.6 24.6c.4-5.9 4.1-9.5 10.9-10-.3 6.7-4 10.4-10.9 10z" fill="#12371F" />
                </g>
            </g>

            <!-- Viewfinder corners. -->
            <g fill="none" stroke="#F4E6BF" stroke-width="3" stroke-linecap="square">
                <path d="M18 54V18h36" />
                <path :d="`M${size - 54} 18h36v36`" />
                <path :d="`M18 ${size - 54}v36h36`" />
                <path :d="`M${size - 54} ${size - 18}h36v-36`" />
            </g>
        </svg>

        <p class="field-readout field-readout-top">
            <span class="field-dot" aria-hidden="true"></span>Zamboanga Peninsula · Region IX
        </p>
        <p v-if="hub" class="field-readout field-readout-bottom num">
            <span class="visually-hidden">{{ hub.name }} is at </span>{{ latitude }}<span aria-hidden="true">&ensp;</span> {{ longitude }}
        </p>
    </div>
</template>

<style scoped>
.field-tile {
    position: relative;
    aspect-ratio: 1;
    border-radius: var(--r-lg);
    overflow: hidden;
    background: var(--leaf-deep);
    box-shadow: var(--shadow-pop), 0 0 0 1px rgba(12, 38, 21, .4);
}
.field-art { display: block; width: 100%; height: 100%; }

.field-scan {
    animation: field-scan 7s linear infinite;
}
@keyframes field-scan {
    from { transform: translateY(0); }
    to   { transform: translateY(620px); }
}

.field-pulse {
    transform-box: fill-box;
    transform-origin: center;
    animation: field-pulse 2.8s ease-out infinite;
}
@keyframes field-pulse {
    0%   { transform: scale(.4); opacity: .9; }
    75%  { opacity: 0; }
    100% { transform: scale(1.9); opacity: 0; }
}

.field-readout {
    position: absolute;
    left: 7%;
    margin: 0;
    display: inline-flex;
    align-items: center;
    gap: .5rem;
    padding: .35rem .7rem;
    border-radius: var(--r-sm);
    background: rgba(12, 38, 21, .78);
    color: var(--on-dark);
    font-size: .75rem;
    font-weight: 700;
    letter-spacing: .08em;
    text-transform: uppercase;
}
.field-readout-top { top: 7%; }
.field-readout-bottom { bottom: 7%; letter-spacing: .04em; color: var(--gold-tint); }
.field-dot {
    width: .5rem;
    height: .5rem;
    border-radius: 50%;
    background: var(--gold);
    box-shadow: 0 0 0 3px rgba(217, 166, 42, .3);
}
</style>
