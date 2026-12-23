<script>
import ContourLines from '@/Components/Motifs/ContourLines.vue';

// One full turn of the ring, in seconds.
const TURN = 70;
// Where the ring starts (and stays, under reduced motion): the first crop at the front.
const START = Math.PI / 2;

// Lady SARAI as a planet with a tilted, Saturn-style ring of crops. On the near half
// of the ring the crops pass in front of her and grow; on the far half they pass
// behind her and shrink. CSS sets the ring's size and tilt (--rx, --ry); a small
// requestAnimationFrame loop sets each crop's place on it (--cos, --sin) and depth.
export default {
    components: { ContourLines },

    props: {
        // [{ name, icon }]
        crops: { type: Array, required: true },
        // { src, srcset, width, height } — her image here is decorative.
        lady: { type: Object, required: true },
    },

    data() {
        return {
            paused: false,
        };
    },

    created() {
        // Not reactive: animation state and DOM handles.
        this.els = [];
        this.angle = START;
        this.raf = null;
        this.last = 0;
        this.inView = false;
        this.hovering = false;
        this.observer = null;
        this.reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    },

    mounted() {
        this.place();
        this.observer = new IntersectionObserver(([entry]) => {
            this.inView = entry.isIntersecting;
            this.sync();
        });
        this.observer.observe(this.$refs.stage);
    },

    beforeUnmount() {
        this.stop();
        this.observer?.disconnect();
    },

    watch: {
        paused() {
            this.sync();
        },
    },

    methods: {
        setEl(el, i) {
            if (el) this.els[i] = el;
        },

        // A mouse resting on the ring holds it still; touch has the Pause button.
        hover(event, on) {
            if (event.pointerType !== 'mouse') return;
            this.hovering = on;
            this.sync();
        },

        sync() {
            const run = this.inView && !this.paused && !this.hovering && !this.reduceMotion;
            if (run) this.start();
            else this.stop();
        },

        start() {
            if (this.raf) return;
            this.last = performance.now();
            this.raf = requestAnimationFrame(this.tick);
        },

        stop() {
            if (this.raf) cancelAnimationFrame(this.raf);
            this.raf = null;
        },

        tick(now) {
            const dt = Math.min(now - this.last, 100) / 1000; // no jump after a background tab
            this.last = now;
            // Decreasing: the near side of the ring moves left to right.
            this.angle = (this.angle - (dt * 2 * Math.PI) / TURN) % (2 * Math.PI);
            this.place();
            this.raf = requestAnimationFrame(this.tick);
        },

        place() {
            const n = this.els.length;
            this.els.forEach((el, i) => {
                const a = this.angle + (i * 2 * Math.PI) / n;
                const sin = Math.sin(a);
                el.style.setProperty('--cos', Math.cos(a).toFixed(4));
                el.style.setProperty('--sin', sin.toFixed(4));
                // Near half (sin > 0): above Lady SARAI (z 50). Far half: below her.
                // Within each half, nearer crops stack over farther ones.
                el.style.zIndex = sin >= 0 ? 70 + Math.round(sin * 9) : 30 + Math.round((sin + 1) * 9);
            });
        },
    },
};
</script>

<template>
    <div class="orbit-frame">
        <div ref="stage" class="orbit" @pointerenter="hover($event, true)" @pointerleave="hover($event, false)">
            <div class="orbit-planet" aria-hidden="true">
                <ContourLines :rings="7" :seed="4" />
            </div>
            <div class="orbit-ring orbit-ring--back" aria-hidden="true"></div>
            <!-- Same files as the hero, so nothing new to download. Decorative here:
                 the hero image already describes her. -->
            <img class="orbit-lady" :src="lady.src" :srcset="lady.srcset"
                 sizes="(min-width: 900px) 27vw, (min-width: 560px) 40vw, 60vw"
                 :width="lady.width" :height="lady.height" alt="" loading="lazy" decoding="async">
            <div class="orbit-ring orbit-ring--front" aria-hidden="true"></div>

            <ul class="orbit-crops">
                <li v-for="(crop, i) in crops" :key="crop.name" :ref="(el) => setEl(el, i)" class="orbit-crop">
                    <!-- Decorative: the name already says which crop it is. -->
                    <span class="orbit-token">
                        <img :src="crop.icon" alt="" width="320" height="320" loading="lazy" decoding="async">
                    </span>
                    <span class="orbit-name">{{ crop.name }}</span>
                </li>
            </ul>
        </div>

        <!-- Moving content needs a way to stop it (WCAG 2.2.2); hover alone misses touch. -->
        <button type="button" class="orbit-toggle" @click="paused = !paused">
            <i :class="paused ? 'ri-play-fill' : 'ri-pause-fill'" aria-hidden="true"></i>
            {{ paused ? 'Play' : 'Pause' }}<span class="visually-hidden"> the turning crops</span>
        </button>
    </div>
</template>

<style scoped>
/* Sizes are in cqi (1% of the frame's width) so the scene scales as one piece;
   the three tiers below change its proportions for wide, medium and narrow frames. */
.orbit-frame { container-type: inline-size; }

.orbit {
    --lady-top: 3cqi;
    --lady-h: 46cqi;
    --planet: 40cqi;
    --rx: 42cqi;          /* the ring's half-width */
    --ry: 9.5cqi;         /* its half-height: the tilt */
    --cy: calc(var(--lady-top) + var(--lady-h) * .53);   /* ring centre, at her hips */
    --token: 8cqi;
    --name: clamp(.8125rem, 1.35cqi, 1.0625rem);
    position: relative;
    isolation: isolate;   /* the layers below stack only against each other */
    height: calc(var(--lady-top) + var(--lady-h) + 3cqi);
}
@container (max-width: 900px) {
    .orbit { --lady-h: 64cqi; --planet: 56cqi; --rx: 43cqi; --ry: 12cqi; --token: 11.5cqi; --name: clamp(.75rem, 2cqi, 1rem); }
}
@container (max-width: 560px) {
    /* Steeper tilt: the big tokens need the room to clear each other at the ends. */
    .orbit { --lady-h: 96cqi; --planet: 82cqi; --rx: 40cqi; --ry: 18cqi; --token: 16cqi; --name: .75rem; }
}

/* Layers, back to front: planet 0, far ring 10, far crops 30–39, Lady SARAI 50,
   near ring 60, near crops 70–79. */
.orbit-planet {
    position: absolute;
    z-index: 0;
    left: 50%;
    top: var(--cy);
    width: var(--planet);
    aspect-ratio: 1;
    translate: -50% -50%;
    border-radius: 50%;
    overflow: hidden;
    color: var(--gold-strong);
    background: radial-gradient(circle at 34% 30%, var(--gold-mist), var(--gold-tint) 55%, #EBD49A);
    box-shadow: inset 0 -1cqi 3cqi rgba(125, 90, 11, .16);
}
.orbit-planet > * { opacity: .35; }

/* The ring: a faint gold band with a dashed line where the crops ride. Two copies,
   cut in half: the far half behind her, the near half across her skirt. */
.orbit-ring {
    position: absolute;
    left: 50%;
    top: var(--cy);
    width: calc(var(--rx) * 2.24);
    height: calc(var(--ry) * 2.24);
    translate: -50% -50%;
    border-radius: 50%;
    background: radial-gradient(closest-side, transparent 72%, rgba(217, 166, 42, .1) 74%,
        rgba(217, 166, 42, .24) 87%, rgba(217, 166, 42, .1) 98%, transparent 100%);
    pointer-events: none;
}
.orbit-ring::after {
    content: '';
    position: absolute;
    left: 50%;
    top: 50%;
    width: calc(100% / 1.12);
    height: calc(100% / 1.12);
    translate: -50% -50%;
    border: 1.5px dashed rgba(192, 143, 23, .6);
    border-radius: 50%;
}
.orbit-ring--back { z-index: 10; clip-path: inset(0 0 50% 0); }
.orbit-ring--front { z-index: 60; clip-path: inset(50% 0 0 0); }

.orbit-lady {
    position: absolute;
    z-index: 50;
    left: 50%;
    top: var(--lady-top);
    width: auto;
    height: var(--lady-h);
    translate: -50% 0;
    filter: drop-shadow(0 1cqi 1.2cqi rgba(20, 35, 26, .2));
    pointer-events: none;
}

.orbit-crops { margin: 0; padding: 0; list-style: none; }   /* no stacking context of its own */

/* Each crop sits with its token's centre on the ring, scaled from 68% (far) to 100% (near). */
.orbit-crop {
    --cos: 0;
    --sin: 1;
    position: absolute;
    left: 50%;
    top: var(--cy);
    width: var(--token);
    transform:
        translate(-50%, -50%)
        translate(calc(var(--rx) * var(--cos)), calc(var(--ry) * var(--sin)))
        scale(calc(.68 + .16 * (1 + var(--sin))));
    will-change: transform;
}
.orbit-token {
    display: grid;
    place-items: center;
    aspect-ratio: 1;
    border-radius: 50%;
    background: var(--paper-card);
    box-shadow: 0 0 0 .35cqi var(--gold-tint), var(--shadow-soft);
}
.orbit-token img { display: block; width: 86%; height: auto; }
/* The name rides above its token. Near the ends of the ring a far crop sits just
   above a near one; a name below would vanish under the near crop. */
.orbit-name {
    position: absolute;
    z-index: 1;
    left: 50%;
    bottom: calc(100% - var(--token) * .12);
    translate: -50% 0;
    padding: .2em .6em;
    border-radius: var(--r-pill);
    background: var(--leaf);
    color: #fff;
    font-family: var(--font-display);
    font-weight: 700;
    font-size: var(--name);
    line-height: 1.2;
    letter-spacing: -.005em;
    white-space: nowrap;
}

.orbit-toggle {
    display: flex;
    align-items: center;
    gap: .35rem;
    margin: .75rem auto 0;
    padding: .35rem .85rem;
    border: 1px solid var(--hairline-firm);
    border-radius: var(--r-pill);
    background: var(--paper-card);
    color: var(--ink-soft);
    font-size: .8125rem;
    font-weight: 600;
}
.orbit-toggle:hover { color: var(--ink); border-color: var(--leaf); }
/* Nothing turns under reduced motion, so there is nothing to pause. */
@media (prefers-reduced-motion: reduce) {
    .orbit-toggle { display: none; }
}
</style>
