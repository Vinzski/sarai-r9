<script>
// One full turn of the ring, in seconds.
const TURN = 70;
// One rise and fall of a crop's gentle float, in seconds.
const BOB = 4.5;
// Where the ring starts (and stays, under reduced motion): the first crop at the front.
const START = Math.PI / 2;

// Lady SARAI with a tilted ring of crops turning around her. On the near half
// of the ring the crops pass in front of her and grow; on the far half they pass
// behind her and shrink. CSS sets the ring's size and tilt (--rx, --ry); a small
// requestAnimationFrame loop sets each crop's place on it (--cos, --sin) and depth.
export default {
    props: {
        // [{ name, icon, tint }]: tint is a CSS colour for the crop's token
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
        this.time = 0; // seconds the ring has been moving, for the float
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
            this.time += dt;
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
                // Each crop floats up and down a little, a step behind the one before it: a slow
                // wave round the ring. Neighbours move nearly together, so they never close in.
                el.style.setProperty('--bob', Math.sin((this.time * 2 * Math.PI) / BOB - i * .7).toFixed(4));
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
            <!-- Same files as the hero, so nothing new to download. Decorative here:
                 the hero image already describes her. -->
            <img class="orbit-lady" :src="lady.src" :srcset="lady.srcset"
                 sizes="(min-width: 900px) 27vw, (min-width: 560px) 40vw, 60vw"
                 :width="lady.width" :height="lady.height" alt="" loading="lazy" decoding="async">

            <ul class="orbit-crops">
                <li v-for="(crop, i) in crops" :key="crop.name" :ref="(el) => setEl(el, i)" class="orbit-crop"
                    :style="{ '--tint': crop.tint }">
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
    --rx: 42cqi;          /* the ring's half-width */
    --ry: 9.5cqi;         /* its half-height: the tilt */
    --cy: calc(var(--lady-top) + var(--lady-h) * .53);   /* ring centre, at her hips */
    --token: 10cqi;
    --float: .9cqi;       /* how far a crop rises and falls */
    --name: clamp(.8125rem, 1.35cqi, 1.0625rem);
    --feet: calc(var(--lady-top) + var(--lady-h) * .99);
    position: relative;
    isolation: isolate;   /* the layers below stack only against each other */
    height: calc(var(--feet) + var(--ry) * .8);
}
@container (max-width: 900px) {
    .orbit { --lady-h: 64cqi; --rx: 43cqi; --ry: 13cqi; --token: 14cqi; --name: clamp(.75rem, 2cqi, 1rem); }
}
@container (max-width: 560px) {
    /* Steeper tilt: the big tokens need the room to clear each other at the ends. */
    .orbit { --lady-h: 96cqi; --rx: 40cqi; --ry: 20cqi; --token: 18cqi; --float: 1.4cqi; --name: .75rem; }
}

/* Layers, back to front: light and ground 0–1, far crops 30–39, Lady SARAI 50,
   near crops 70–79. */

/* Warm light behind her, and a patch of green ground under her, tilted like the ring. */
.orbit::before {
    content: '';
    position: absolute;
    z-index: 0;
    inset: 0;
    background:
        radial-gradient(calc(var(--lady-h) * .62) calc(var(--lady-h) * .5)
            at 50% calc(var(--lady-top) + var(--lady-h) * .4), var(--gold-tint),
            color-mix(in srgb, var(--gold-tint) 70%, transparent) 40%, transparent),
        radial-gradient(calc(var(--rx) * .9) calc(var(--ry) * .7)
            at 50% var(--feet), var(--leaf-tint),
            color-mix(in srgb, var(--leaf-tint) 75%, transparent) 45%, transparent);
    pointer-events: none;
}
/* Her shadow, where her feet meet the ground. */
.orbit::after {
    content: '';
    position: absolute;
    z-index: 1;
    left: calc(50% - var(--lady-h) * .08);
    top: var(--feet);
    width: calc(var(--lady-h) * .34);
    height: calc(var(--lady-h) * .05);
    translate: -50% -50%;
    border-radius: 50%;
    background: radial-gradient(closest-side, rgba(20, 35, 26, .26), rgba(20, 35, 26, 0));
    pointer-events: none;
}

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

/* Each crop sits with its token's centre on the ring (give or take its float),
   scaled from 68% (far) to 100% (near). */
.orbit-crop {
    --cos: 0;
    --sin: 1;
    --bob: 0;
    position: absolute;
    left: 50%;
    top: var(--cy);
    width: var(--token);
    transform:
        translate(-50%, -50%)
        translate(calc(var(--rx) * var(--cos)), calc(var(--ry) * var(--sin) + var(--float) * var(--bob)))
        scale(calc(.68 + .16 * (1 + var(--sin))));
    will-change: transform;
}
/* Each token is washed in its crop's own colour (--tint, from the crop list). */
.orbit-token {
    display: grid;
    place-items: center;
    aspect-ratio: 1;
    border-radius: 50%;
    background: color-mix(in srgb, var(--tint, var(--gold)) 14%, var(--paper-card));
    box-shadow: 0 0 0 .45cqi color-mix(in srgb, var(--tint, var(--gold)) 45%, var(--paper-card)), var(--shadow-soft);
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
