<script>
import { hubs } from '@/data/hubs.js';
import { SARAI_URL } from '@/data/site.js';
import HubList from '@/Components/Hubs/HubList.vue';
import HubMap from '@/Components/Hubs/HubMap.vue';
import ContourLines from '@/Components/Motifs/ContourLines.vue';
import CropRows from '@/Components/Motifs/CropRows.vue';
import { searchHubs } from '@/Shared/hubs.js';

// Lady SARAI, the program's character, trimmed from the original artwork and saved
// in three widths (public/images/lady-sarai/). The browser picks one from `sizes`.
const LADY_SARAI = {
    src: '/images/lady-sarai/lady-sarai-660.webp',
    srcset: [440, 660, 880].map((w) => `/images/lady-sarai/lady-sarai-${w}.webp ${w}w`).join(', '),
    sizes: '(min-width: 768px) min(26rem, 36vw), 15rem',
    width: 880,
    height: 1409,
    alt: 'Lady SARAI, a farmer in a straw hat, carrying a tray of rice, corn, coconut, banana, cacao, sugarcane and tomatoes, and a basket of fish and crabs',
};

// The acronym, letter by letter.
const ACRONYM = [
    { letter: 'S', rest: 'marter' },
    { letter: 'A', rest: 'pproaches to' },
    { letter: 'R', rest: 'einvigorate' },
    { letter: 'A', rest: 'griculture as an' },
    { letter: 'I', rest: 'ndustry in the Philippines' },
];

// What SARAI offers. `question` is the farm question each tool answers.
const TOOLS = [
    {
        name: 'SPIDTECH',
        icon: 'ri-bug-line',
        what: 'Pest identification',
        question: 'What is eating my crop?',
        text: 'Helps farmers and technicians identify the pests on their crops, so the right control can be chosen sooner.',
    },
    {
        name: 'WAISS',
        icon: 'ri-drop-line',
        what: 'Irrigation timing based on soil moisture',
        question: 'Do my crops need water today?',
        text: 'Checks how wet the soil really is and tells you when to irrigate, so crops get water on time and none is wasted.',
    },
    {
        name: 'AWS',
        icon: 'ri-rainy-line',
        what: 'Automatic Weather Station',
        question: 'What is the weather doing on my farm?',
        text: 'Records the weather where it is set up, such as rainfall and temperature, and reports it in real time.',
    },
    {
        name: 'CL-SEAMS',
        icon: 'ri-earth-line',
        what: 'Community-level crop monitoring from satellite data',
        question: 'How are crops doing across our area?',
        text: 'Uses satellite images to follow crops across a whole community, so LGUs can plan and act early.',
    },
];

// The nine priority crops, in their order around Lady SARAI. `icon` is SARAI's own
// crop icon (public/images/crops/, one shared crop so their sizes match).
const CROPS = [
    { name: 'Rice', icon: '/images/crops/rice.png' },
    { name: 'Corn', icon: '/images/crops/corn.png' },
    { name: 'Banana', icon: '/images/crops/banana.png' },
    { name: 'Coconut', icon: '/images/crops/coconut.png' },
    { name: 'Coffee', icon: '/images/crops/coffee.png' },
    { name: 'Cacao', icon: '/images/crops/cacao.png' },
    { name: 'Sugarcane', icon: '/images/crops/sugarcane.png' },
    { name: 'Soybean', icon: '/images/crops/soybean.png' },
    { name: 'Tomato', icon: '/images/crops/tomato.png' },
];

// How a hub helps.
const HELPS = [
    {
        icon: 'ri-megaphone-line',
        title: 'Crop advisories',
        text: 'Advice made for local conditions, based on weather and field data, to help you decide what to do on your farm.',
    },
    {
        icon: 'ri-presentation-line',
        title: 'Training',
        text: 'Hands-on training in SARAI tools such as SPIDTECH and WAISS, for farmers, farm technicians and LGU staff.',
    },
    {
        icon: 'ri-government-line',
        title: 'Local coordination with LGUs',
        text: 'The hub works with local government units, so SARAI tools and advice reach farmers through the agriculture offices they already know.',
    },
];

// Show a search box above the landing-page list once there are this many hubs.
const SEARCH_FROM = 7;

export default {
    components: { ContourLines, CropRows, HubList, HubMap },

    data() {
        return {
            hubs,
            query: '',
            selectedId: null,
            acronym: ACRONYM,
            tools: TOOLS,
            crops: CROPS,
            helps: HELPS,
            lady: LADY_SARAI,
            orbitPaused: false,
            saraiUrl: SARAI_URL,
        };
    },

    computed: {
        visibleHubs() {
            return searchHubs(this.hubs, this.query);
        },
        searchable() {
            return this.hubs.length >= SEARCH_FROM;
        },
    },

    watch: {
        visibleHubs(list) {
            if (this.selectedId && !list.some((hub) => hub.id === this.selectedId)) this.selectedId = null;
        },
    },

    methods: {
        pad(n) {
            return String(n).padStart(2, '0');
        },
    },
};
</script>

<template>
    <!-- 1 · Hero ---------------------------------------------------------- -->
    <section class="hero" aria-labelledby="hero-title">
        <ContourLines class="hero-contours" :rings="12" :seed="2" />

        <div class="container-xl hero-grid">
            <div class="hero-copy">
                <p class="eyebrow hero-rise">DOST Region IX · Zamboanga Peninsula</p>
                <h1 id="hero-title" class="hero-title hero-rise">
                    Smarter farming for the <span class="hero-title-accent">Zamboanga Peninsula</span>
                </h1>
                <p class="hero-lead hero-rise">
                    SARAI puts weather data, crop monitoring, and pest and irrigation advice in the hands of
                    farmers and local governments across Region IX.
                </p>
                <div class="hero-rise">
                    <a href="#find-a-hub" class="btn btn-primary btn-lg hero-cta">
                        <i class="ri-map-pin-2-line" aria-hidden="true"></i>Find a SARAI Hub
                    </a>
                </div>
            </div>

            <!-- Lady SARAI stands in the crop rows below (see .hero-art). -->
            <div class="hero-art hero-rise">
                <img class="hero-lady" :src="lady.src" :srcset="lady.srcset" :sizes="lady.sizes"
                     :width="lady.width" :height="lady.height" :alt="lady.alt" fetchpriority="high">
            </div>
        </div>

        <CropRows class="hero-rows" />
    </section>

    <!-- 2 · What is SARAI -------------------------------------------------- -->
    <section id="about" class="section about" aria-labelledby="about-title">
        <div class="container-xl">
            <div class="row gx-4 gy-5 gx-lg-5 align-items-center">
                <div class="col-lg-5">
                    <p class="eyebrow">What is SARAI</p>
                    <h2 id="about-title" class="section-title">Farm science that reaches the field</h2>
                    <p>
                        SARAI stands for <strong>Smarter Approaches to Reinvigorate Agriculture as an Industry
                        in the Philippines</strong>. It is a program of the Department of Science and Technology
                        (DOST) with the University of the Philippines Los Baños (UPLB).
                    </p>
                    <p>
                        SARAI turns weather, soil and satellite data into advice farmers can act on, such as
                        when to water and how to deal with pests. In Zamboanga Peninsula, DOST Region IX brings
                        this work to local farmers and LGUs.
                    </p>
                    <a :href="saraiUrl" class="arrow-link" target="_blank" rel="noopener">
                        Learn more at sarai.ph<i class="ri-arrow-right-up-line" aria-hidden="true"></i>
                        <span class="visually-hidden">(opens in a new tab)</span>
                    </a>
                </div>

                <div class="col-lg-7">
                    <p class="acronym" aria-hidden="true">
                        <span v-for="(part, i) in acronym" :key="i" class="acronym-row">
                            <span class="acronym-letter">{{ part.letter }}</span><span class="acronym-rest">{{ part.rest }}</span>
                        </span>
                    </p>
                </div>
            </div>
        </div>
    </section>

    <!-- 3 · Find a hub ------------------------------------------------------ -->
    <section id="find-a-hub" class="section section-deep find" aria-labelledby="find-title">
        <div class="container-xl">
            <div class="find-head">
                <div>
                    <p class="eyebrow">Find a hub</p>
                    <h2 id="find-title" class="section-title">Find a SARAI Hub</h2>
                    <p class="section-lead mb-0">
                        A SARAI Hub is your local contact for SARAI tools, advisories and training in Region IX.
                    </p>
                </div>
                <Link :href="route('hubs')" class="arrow-link find-full">
                    Open the full hub map<i class="ri-arrow-right-line" aria-hidden="true"></i>
                </Link>
            </div>

            <div class="find-body">
                <div class="find-map">
                    <HubMap :hubs="visibleHubs" :selected-id="selectedId" gesture-lock @select="selectedId = $event" />
                </div>
                <div class="find-list">
                    <HubList v-model:query="query" :hubs="visibleHubs" :total="hubs.length" :selected-id="selectedId"
                             :searchable="searchable" id-prefix="home-hubs" @select="selectedId = $event" />
                </div>
            </div>
        </div>
    </section>

    <!-- 4 · What SARAI offers ---------------------------------------------- -->
    <section id="tools" class="section section-dark tools" aria-labelledby="tools-title">
        <ContourLines class="tools-contours" :rings="11" :seed="5" />
        <div class="container-xl position-relative">
            <p class="eyebrow">What SARAI offers</p>
            <h2 id="tools-title" class="section-title">Tools that answer everyday farm questions</h2>
            <p class="section-lead">Four SARAI tools, each built around a question farmers ask every season.</p>

            <div class="tools-grid">
                <article v-for="(tool, i) in tools" :key="tool.name" class="tool">
                    <div class="tool-top">
                        <span class="tool-icon"><i :class="tool.icon" aria-hidden="true"></i></span>
                        <span class="tool-index num" aria-hidden="true">{{ pad(i + 1) }}</span>
                    </div>
                    <h3 class="tool-name">{{ tool.name }}</h3>
                    <p class="tool-what">{{ tool.what }}</p>
                    <p class="tool-question">“{{ tool.question }}”</p>
                    <p class="tool-text">{{ tool.text }}</p>
                </article>
            </div>
        </div>
    </section>

    <!-- 5 · Priority crops -------------------------------------------------- -->
    <section id="crops" class="section crops" aria-labelledby="crops-title">
        <div class="container-xl">
            <div class="row gx-4 gy-5 gx-lg-5 align-items-center">
                <div class="col-lg-5">
                    <p class="eyebrow">Priority crops</p>
                    <h2 id="crops-title" class="section-title">Nine crops at the heart of SARAI</h2>
                    <p class="section-lead">
                        SARAI's tools and advisories focus on nine priority crops grown by Filipino farmers.
                    </p>
                </div>
                <div class="col-lg-7">
                    <!-- Lady SARAI is the planet; the crops are her slowly turning ring. -->
                    <div class="orbit" :class="{ 'is-paused': orbitPaused }" :style="{ '--count': crops.length }">
                        <div class="orbit-planet" aria-hidden="true">
                            <ContourLines :rings="7" :seed="4" />
                        </div>
                        <!-- Same files as the hero, so nothing new to download. Decorative here:
                             the hero image already describes her. -->
                        <img class="orbit-lady" :src="lady.src" :srcset="lady.srcset" sizes="(min-width: 992px) 14rem, 36vw"
                             :width="lady.width" :height="lady.height" alt="" loading="lazy" decoding="async">
                        <ul class="orbit-ring">
                            <li v-for="(crop, i) in crops" :key="crop.name" class="orbit-slot" :style="{ '--i': i }">
                                <span class="orbit-crop">
                                    <!-- Decorative: the name below already says which crop it is. -->
                                    <span class="orbit-token">
                                        <img :src="crop.icon" alt="" width="320" height="320" loading="lazy" decoding="async">
                                    </span>
                                    <span class="orbit-name">{{ crop.name }}</span>
                                </span>
                            </li>
                        </ul>
                    </div>
                    <!-- Moving content needs a way to stop it (WCAG 2.2.2); hover alone misses touch. -->
                    <button type="button" class="orbit-toggle" @click="orbitPaused = !orbitPaused">
                        <i :class="orbitPaused ? 'ri-play-fill' : 'ri-pause-fill'" aria-hidden="true"></i>
                        {{ orbitPaused ? 'Play' : 'Pause' }}<span class="visually-hidden"> the turning crops</span>
                    </button>
                </div>
            </div>
        </div>
    </section>

    <!-- 6 · How a hub helps ------------------------------------------------- -->
    <section id="how-hubs-help" class="section section-deep helps" aria-labelledby="helps-title">
        <div class="container-xl">
            <p class="eyebrow">How a hub helps</p>
            <h2 id="helps-title" class="section-title">What a SARAI Hub does for your area</h2>

            <ol class="helps-steps">
                <li v-for="(help, i) in helps" :key="help.title" class="help">
                    <span class="help-marker" aria-hidden="true"><i :class="help.icon"></i></span>
                    <span class="help-index num" aria-hidden="true">{{ pad(i + 1) }}</span>
                    <h3 class="help-title">{{ help.title }}</h3>
                    <p class="help-text">{{ help.text }}</p>
                </li>
            </ol>

            <div class="helps-cta">
                <p class="helps-cta-text">See where the hub is and how to get there.</p>
                <Link :href="route('hubs')" class="btn btn-gold">
                    <i class="ri-map-2-line" aria-hidden="true"></i>Open the hub map
                </Link>
            </div>
        </div>
    </section>
</template>

<style scoped>
/* =============================================================================
   1 · Hero
   ========================================================================== */
.hero {
    /* The crop rows at the foot of the hero; Lady SARAI stands in them. */
    --rows-gap: clamp(3rem, 6vw, 5rem);
    --rows-h: clamp(4.5rem, 9vw, 8rem);
    position: relative;
    overflow: hidden;
    padding-top: clamp(3rem, 7vw, 6rem);
}
.hero-contours {
    position: absolute;
    top: -12%;
    right: -18%;
    width: 85%;
    height: 120%;
    color: var(--leaf);
    opacity: .1;
}
.hero-grid {
    position: relative;
    display: grid;
    grid-template-columns: minmax(0, 1.15fr) minmax(0, .85fr);
    gap: clamp(2rem, 5vw, 5rem);
    align-items: center;
}
.hero-title {
    font-size: clamp(2.6rem, 6.4vw, 5.25rem);
    font-weight: 800;
    letter-spacing: -.035em;
    line-height: .98;
    margin-bottom: 1.5rem;
}
.hero-title-accent {
    color: var(--leaf);
    background: linear-gradient(transparent 72%, var(--gold-tint) 72% 94%, transparent 94%);
    -webkit-box-decoration-break: clone;
    box-decoration-break: clone;
}
.hero-lead {
    font-size: clamp(1.125rem, 1.6vw, 1.3125rem);
    color: var(--ink-soft);
    max-width: 34rem;
    margin-bottom: 2rem;
}
.hero-cta { --bs-btn-padding-x: 1.6rem; --bs-btn-padding-y: .9rem; }
/* Her feet reach about 60% of the way into the crop rows. */
.hero-art {
    position: relative;
    z-index: 1;
    align-self: end;
    justify-self: end;
    width: 100%;
    max-width: 26rem;
    margin-bottom: calc(-1 * (var(--rows-gap) + var(--rows-h) * .6));
}
.hero-lady { display: block; width: 100%; height: auto; }
/* A soft shadow on the ground under her feet. */
.hero-art::after {
    content: '';
    position: absolute;
    z-index: -1;
    left: 10%;
    width: 54%;
    bottom: -1.5%;
    height: 4%;
    border-radius: 50%;
    background: radial-gradient(closest-side, rgba(20, 35, 26, .24), rgba(20, 35, 26, 0));
}
.hero-rows {
    height: var(--rows-h);
    margin-top: var(--rows-gap);
    color: var(--leaf);
    opacity: .28;
}

/* A gentle rise as the page opens (none under reduced motion). */
.hero-rise { animation: rise .7s var(--ease-out) both; }
.hero-copy .hero-rise:nth-child(2) { animation-delay: .06s; }
.hero-copy .hero-rise:nth-child(3) { animation-delay: .12s; }
.hero-copy .hero-rise:nth-child(4) { animation-delay: .18s; }
.hero-art.hero-rise { animation-delay: .15s; }
@keyframes rise {
    from { opacity: 0; transform: translateY(14px); }
    to   { opacity: 1; transform: none; }
}

@media (max-width: 991.98px) {
    .hero-grid { grid-template-columns: minmax(0, 1.2fr) minmax(0, .8fr); }
}
/* Phones: one column, Lady SARAI under the text at the right, still in the rows. */
@media (max-width: 767.98px) {
    .hero-grid { grid-template-columns: 1fr; }
    .hero-art { max-width: 15rem; }
}

/* =============================================================================
   2 · What is SARAI
   ========================================================================== */
.about { padding-top: clamp(2rem, 4vw, 3.5rem); }
.about p { max-width: 34rem; }

.acronym {
    display: grid;
    margin: 0;
    border-top: 1px solid var(--hairline-firm);
}
.acronym-row {
    display: flex;
    align-items: baseline;
    gap: .15rem;
    padding: .55rem 0;
    border-bottom: 1px solid var(--hairline-firm);
    font-family: var(--font-display);
    font-optical-sizing: auto;
    font-size: clamp(1.5rem, 3.6vw, 2.75rem);
    font-weight: 600;
    letter-spacing: -.025em;
    line-height: 1.1;
    color: var(--ink-soft);
}
.acronym-letter {
    display: inline-block;
    min-width: 1.15em;
    font-weight: 800;
    color: var(--leaf);
}
.acronym-row:nth-child(odd) .acronym-letter { color: var(--gold-ink); }

/* =============================================================================
   3 · Find a hub
   ========================================================================== */
.find {
    background:
        linear-gradient(var(--hairline) 1px, transparent 1px) 0 0 / 64px 64px,
        linear-gradient(90deg, var(--hairline) 1px, transparent 1px) 0 0 / 64px 64px,
        var(--paper-deep);
}
.find-head {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: 1rem 2rem;
    margin-bottom: 2rem;
}
.find-full { white-space: nowrap; }

.find-body {
    display: grid;
    grid-template-columns: minmax(17rem, 1fr) minmax(0, 2.2fr);
    grid-template-areas: 'list map';
    gap: 1.25rem;
    height: 36rem;
}
.find-map { grid-area: map; min-height: 0; }
/* The panel hugs its hubs; once they outgrow the map's height the list scrolls. */
.find-list {
    grid-area: list;
    align-self: start;
    display: flex;
    flex-direction: column;
    min-height: 0;
    max-height: 100%;
    padding: 1.25rem;
    border-radius: var(--r-lg);
    background: rgba(247, 243, 234, .9);
    box-shadow: 0 0 0 1px var(--hairline);
}

.find-list > .hub-list { flex: 1 1 auto; }

@media (max-width: 991.98px) {
    .find-body {
        grid-template-columns: 1fr;
        grid-template-areas: 'map' 'list';
        height: auto;
    }
    .find-map { height: 26rem; }
    /* Stacked, the list has no map beside it to set its height: cap it so many hubs
       don't stretch the page, and let a swipe at its end carry on scrolling the page. */
    .find-list { max-height: 34rem; }
    .find-list :deep(.hub-items) { overscroll-behavior: auto; }
}
@media (max-width: 575.98px) {
    .find-list { padding: 1rem; }
}

/* =============================================================================
   4 · What SARAI offers
   ========================================================================== */
.tools { overflow: hidden; }
.tools-contours {
    position: absolute;
    left: -25%;
    bottom: -30%;
    width: 80%;
    height: 110%;
    color: var(--leaf-bright);
    opacity: .16;
}
.tools-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    margin-top: 3rem;
    border-top: 1px solid var(--hairline-dark);
}
.tool {
    padding: 2rem 2rem 2.25rem 0;
    border-bottom: 1px solid var(--hairline-dark);
}
.tool:nth-child(even) { padding: 2rem 0 2.25rem 2rem; border-left: 1px solid var(--hairline-dark); }

.tool-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 1.25rem; }
.tool-icon {
    display: inline-grid;
    place-items: center;
    width: 3rem;
    height: 3rem;
    border-radius: 50%;
    border: 1px solid rgba(217, 166, 42, .45);
    color: var(--gold);
    font-size: 1.4rem;
}
.tool-index { font-size: .8125rem; font-weight: 700; letter-spacing: .1em; color: var(--on-dark-soft); }
.tool-name {
    font-size: clamp(2rem, 3.6vw, 2.75rem);
    font-weight: 800;
    letter-spacing: -.03em;
    color: var(--on-dark);
    margin-bottom: .35rem;
}
.tool-what { font-weight: 700; color: var(--gold); margin-bottom: .9rem; }
.tool-question {
    font-family: var(--font-display);
    font-size: 1.25rem;
    font-weight: 500;
    line-height: 1.3;
    color: var(--on-dark);
    margin-bottom: .6rem;
}
.tool-text { color: var(--on-dark-soft); margin: 0; max-width: 30rem; }

@media (max-width: 767.98px) {
    .tools-grid { grid-template-columns: 1fr; }
    .tool,
    .tool:nth-child(even) { padding: 1.75rem 0 2rem; border-left: 0; }
}

/* =============================================================================
   5 · Priority crops: Lady SARAI as a planet, the nine crops as her ring
   ========================================================================== */
/* Everything inside is sized in cqi (1% of the orbit's width), so the whole
   figure scales as one piece from a phone to a desktop. */
.orbit {
    --r: 40cqi;           /* ring radius */
    --token: 14cqi;       /* a crop's round token */
    --turn: 150s;         /* one full turn of the ring */
    position: relative;
    container-type: inline-size;
    width: 100%;
    max-width: 38rem;
    aspect-ratio: 1;
    margin-inline: auto;
}

/* The planet: a gold disc with contour lines, Lady SARAI standing in it. */
.orbit-planet {
    position: absolute;
    left: 50%;
    top: 50%;
    width: 54cqi;
    aspect-ratio: 1;
    translate: -50% -50%;
    border-radius: 50%;
    overflow: hidden;
    color: var(--gold-strong);
    background: radial-gradient(circle at 34% 30%, var(--gold-mist), var(--gold-tint) 55%, #EBD49A);
    box-shadow: inset 0 -1.2cqi 3cqi rgba(125, 90, 11, .18), 0 2cqi 5cqi rgba(20, 35, 26, .1);
}
.orbit-planet > * { opacity: .35; }
.orbit-lady {
    position: absolute;
    left: 50%;
    bottom: 26cqi;
    width: auto;
    height: 55cqi;
    translate: -50% 0;
    filter: drop-shadow(0 1cqi 1.2cqi rgba(20, 35, 26, .2));
}

/* The ring turns; each crop turns back the other way, so it stays upright. */
.orbit-ring {
    position: absolute;
    inset: 0;
    margin: 0;
    padding: 0;
    list-style: none;
    animation: orbit-turn var(--turn) linear infinite;
}
.orbit-ring::before {
    content: '';
    position: absolute;
    left: 50%;
    top: 50%;
    width: calc(var(--r) * 2);
    aspect-ratio: 1;
    translate: -50% -50%;
    border: 2px dashed rgba(192, 143, 23, .5);
    border-radius: 50%;
}
.orbit-slot {
    --a: calc(var(--i) * 360deg / var(--count));
    position: absolute;
    left: 50%;
    top: 50%;
    transform: rotate(var(--a)) translateY(calc(var(--r) * -1)) rotate(calc(var(--a) * -1));
}
.orbit-crop {
    position: absolute;
    translate: -50% calc(var(--token) / -2);
    display: flex;
    flex-direction: column;
    align-items: center;
    /* Turn about the token's centre, which sits exactly on the ring. */
    transform-origin: 50% calc(var(--token) / 2);
    animation: orbit-turn var(--turn) linear infinite reverse;
}
.orbit-token {
    display: grid;
    place-items: center;
    width: var(--token);
    aspect-ratio: 1;
    border-radius: 50%;
    background: var(--paper-card);
    box-shadow: 0 0 0 .5cqi var(--gold-tint), var(--shadow-soft);
}
.orbit-token img { display: block; width: 86%; height: auto; }
.orbit-name {
    margin-top: -1.6cqi;
    padding: .2em .6em;
    border-radius: var(--r-pill);
    background: var(--leaf);
    color: #fff;
    font-family: var(--font-display);
    font-weight: 700;
    font-size: clamp(.75rem, 2.5cqi, 1rem);
    line-height: 1.2;
    letter-spacing: -.005em;
    white-space: nowrap;
}

/* Hold still while someone is looking closely, or after Pause. */
.orbit:hover .orbit-ring,
.orbit:hover .orbit-crop,
.orbit.is-paused .orbit-ring,
.orbit.is-paused .orbit-crop { animation-play-state: paused; }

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

@keyframes orbit-turn {
    to { rotate: 360deg; }
}

/* =============================================================================
   6 · How a hub helps
   ========================================================================== */
.helps-steps {
    list-style: none;
    margin: 3rem 0 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 2.5rem;
    position: relative;
}
/* An irrigation channel joining the three steps. */
.helps-steps::before {
    content: '';
    position: absolute;
    top: 1.75rem;
    left: 1.75rem;
    right: 1.75rem;
    border-top: 2px dashed var(--gold);
}
.help { position: relative; }
.help-marker {
    position: relative;
    display: grid;
    place-items: center;
    width: 3.5rem;
    height: 3.5rem;
    margin-bottom: 1.25rem;
    border-radius: 50%;
    background: var(--leaf);
    color: #fff;
    font-size: 1.5rem;
    box-shadow: 0 0 0 6px var(--paper-deep);
}
.help-index {
    position: absolute;
    top: .2rem;
    left: 4.5rem;
    padding: 0 .4rem;
    background: var(--paper-deep);
    font-size: .8125rem;
    font-weight: 700;
    letter-spacing: .1em;
    color: var(--gold-ink);
}
.help-title { font-size: 1.5rem; margin-bottom: .6rem; }
.help-text { color: var(--ink-soft); margin: 0; max-width: 22rem; }

.helps-cta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 1rem 2rem;
    margin-top: 3.5rem;
    padding: 1.5rem 1.75rem;
    border-radius: var(--r-lg);
    background: var(--leaf-deep);
    color: var(--on-dark);
}
.helps-cta-text {
    margin: 0;
    font-family: var(--font-display);
    font-size: clamp(1.25rem, 2.2vw, 1.625rem);
    font-weight: 700;
    letter-spacing: -.015em;
}

@media (max-width: 991.98px) {
    .helps-steps { grid-template-columns: 1fr; gap: 2rem; }
    .helps-steps::before {
        top: 1.75rem;
        bottom: 1.75rem;
        left: 1.75rem;
        right: auto;
        border-top: 0;
        border-left: 2px dashed var(--gold);
    }
    .help { padding-left: 5rem; }
    .help-marker { position: absolute; left: 0; top: 0; margin: 0; }
    .help-index { position: static; display: inline-block; padding: 0; margin-bottom: .25rem; }
}
</style>
