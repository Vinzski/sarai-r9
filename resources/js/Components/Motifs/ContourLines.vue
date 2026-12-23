<script>
// Topographic contour rings: light, decorative background line work.
// The color comes from the parent (`color`, usually with low opacity).
export default {
    props: {
        rings: { type: Number, default: 10 },
        // Shifts the wobble so two sections don't show the same rings.
        seed: { type: Number, default: 1 },
    },

    computed: {
        paths() {
            const cx = 400;
            const cy = 300;
            const steps = 90;
            return Array.from({ length: this.rings }, (_, ring) => {
                const base = 34 + ring * 32;
                const points = Array.from({ length: steps }, (__, k) => {
                    const t = (k / steps) * Math.PI * 2;
                    const r = base
                        + Math.sin(3 * t + this.seed + ring * 0.32) * (5 + ring * 1.7)
                        + Math.sin(5 * t + this.seed * 2.1 - ring * 0.21) * (2.5 + ring * 0.9);
                    return `${(cx + Math.cos(t) * r * 1.32).toFixed(1)} ${(cy + Math.sin(t) * r).toFixed(1)}`;
                });
                return `M${points.join('L')}Z`;
            });
        },
    },
};
</script>

<template>
    <svg class="contour-lines" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
        <path v-for="(d, i) in paths" :key="i" :d="d" fill="none" stroke="currentColor"
              :stroke-width="i % 4 === 3 ? 1.6 : 0.9" vector-effect="non-scaling-stroke" />
    </svg>
</template>

<style scoped>
.contour-lines { display: block; width: 100%; height: 100%; pointer-events: none; }
</style>
