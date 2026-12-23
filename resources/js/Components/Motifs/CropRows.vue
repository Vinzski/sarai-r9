<script>
// Crop rows running to the horizon: a decorative band between sections.
const WIDTH = 1440;
const HEIGHT = 140;
const SPACING = 36;
const NARROWING = 0.42;   // how much the rows close up at the horizon

export default {
    computed: {
        rows() {
            const mid = WIDTH / 2;
            const lines = [];
            for (let x = -WIDTH; x <= WIDTH * 2; x += SPACING) {
                lines.push({ x1: x, x2: mid + (x - mid) * NARROWING });
            }
            return lines;
        },
    },
    created() {
        this.width = WIDTH;
        this.height = HEIGHT;
    },
};
</script>

<template>
    <svg class="crop-rows" :viewBox="`0 0 ${width} ${height}`" preserveAspectRatio="xMidYMax slice"
         aria-hidden="true" focusable="false">
        <defs>
            <linearGradient id="crop-rows-fade" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stop-color="#fff" stop-opacity="0" />
                <stop offset="1" stop-color="#fff" stop-opacity="1" />
            </linearGradient>
            <mask id="crop-rows-mask">
                <rect :width="width" :height="height" fill="url(#crop-rows-fade)" />
            </mask>
        </defs>
        <g mask="url(#crop-rows-mask)" stroke="currentColor">
            <line v-for="row in rows" :key="row.x1" :x1="row.x1" :y1="height" :x2="row.x2" y2="0"
                  stroke-width="1.4" vector-effect="non-scaling-stroke" />
        </g>
    </svg>
</template>

<style scoped>
.crop-rows { display: block; width: 100%; height: 100%; pointer-events: none; }
</style>
