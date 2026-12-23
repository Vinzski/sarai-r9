<script>
import { SARAI_URL, brandLogo, partners, sectionLinks } from '@/data/site.js';

export default {
    data() {
        return {
            // Mobile menu only; from lg up the links are always shown.
            navOpen: false,
            brandLogo,
            partners,
            sectionLinks,
            saraiUrl: SARAI_URL,
            year: new Date().getFullYear(),
        };
    },

    computed: {
        // Tab title and description from the page's controller (PageController).
        meta() {
            return this.$page.props.meta ?? {};
        },
        onHome() {
            return this.$page.component === 'Home';
        },
        onHubs() {
            return this.$page.component === 'Hubs/Index';
        },
    },

    mounted() {
        // Opened at a section (/#crops, e.g. from the map page's menu): the browser jumps
        // there before the self-hosted fonts load, and the text reflows under it. Jump
        // again once they have, so the section lands just below the navbar.
        const id = decodeURIComponent(window.location.hash.slice(1));
        if (!id) return;
        document.fonts.ready.then(() => requestAnimationFrame(() => {
            document.getElementById(id)?.scrollIntoView({ behavior: 'instant' });
        }));
    },

    methods: {
        // On the landing page a section link only scrolls; elsewhere it loads the page first.
        sectionHref(id) {
            return this.onHome ? `#${id}` : `${route('home')}#${id}`;
        },
    },
};
</script>

<template>
    <Head :title="meta.tab">
        <meta head-key="description" name="description" :content="meta.description">
    </Head>

    <a class="skip-link" href="#main">Skip to main content</a>

    <!-- The header is the banner landmark; BNavbar renders the <nav> inside it. -->
    <header class="sticky-top">
        <BNavbar toggleable="lg" container="xl" class="site-nav" aria-label="Main">
            <a :href="route('home')" class="navbar-brand site-brand">
                <img class="site-brand-logo" :src="brandLogo.src" :alt="brandLogo.alt"
                     :width="brandLogo.width" :height="brandLogo.height" fetchpriority="high">
            </a>

            <button type="button" class="navbar-toggler site-nav-toggle" aria-controls="site-nav-links"
                    :aria-expanded="navOpen ? 'true' : 'false'" @click="navOpen = !navOpen">
                <i :class="navOpen ? 'ri-close-line' : 'ri-menu-line'" aria-hidden="true"></i>
                <span class="visually-hidden">{{ navOpen ? 'Close menu' : 'Open menu' }}</span>
            </button>

            <BCollapse id="site-nav-links" v-model="navOpen" is-nav>
                <ul class="navbar-nav ms-lg-auto align-items-lg-center gap-lg-1">
                    <li v-for="link in sectionLinks" :key="link.id" class="nav-item">
                        <a class="nav-link" :href="sectionHref(link.id)" @click="navOpen = false">
                            {{ link.label }}
                        </a>
                    </li>
                    <li class="nav-item ms-lg-2 mt-2 mt-lg-0">
                        <a :href="route('hubs')" class="btn btn-primary btn-sm" :aria-current="onHubs ? 'page' : null">
                            <i class="ri-map-pin-2-line" aria-hidden="true"></i>Hub map
                        </a>
                    </li>
                </ul>
            </BCollapse>
        </BNavbar>
    </header>

    <main id="main" tabindex="-1">
        <slot />
    </main>

    <!-- Light, so every logo shows as designed: no tiles, no recolouring. Only the
         thin base strip is dark. -->
    <footer class="site-footer">
        <div class="container-xl footer-main">
            <div class="row gx-4 gy-5">
                <div class="col-lg-5">
                    <img class="footer-logo" :src="brandLogo.src" :alt="brandLogo.alt"
                         :width="brandLogo.width" :height="brandLogo.height" loading="lazy">
                    <p class="footer-text">
                        Project SARAI in Zamboanga Peninsula, brought to the region by the
                        Department of Science and Technology Region IX.
                    </p>
                    <a :href="saraiUrl" class="arrow-link" target="_blank" rel="noopener">
                        Visit the national SARAI website, sarai.ph
                        <i class="ri-arrow-right-up-line" aria-hidden="true"></i>
                        <span class="visually-hidden">(opens in a new tab)</span>
                    </a>
                </div>

                <div class="col-lg-7">
                    <h2 class="footer-heading">Brought to you by</h2>
                    <ul class="partner-list">
                        <li v-for="partner in partners" :key="partner.name" class="partner">
                            <!-- A wordmark already spells the full name: it stands alone, and its
                                 alt text says it. A mark sits beside its name, so it needs none. -->
                            <img v-if="partner.wordmark" class="partner-logo partner-logo--wordmark"
                                 :src="partner.logo" :alt="partner.full" :width="partner.width"
                                 :height="partner.height" loading="lazy">
                            <template v-else>
                                <img class="partner-logo" :src="partner.logo" alt="" :width="partner.width"
                                     :height="partner.height" loading="lazy">
                                <span>
                                    <span class="partner-name">{{ partner.name }}</span>
                                    <span class="partner-full">{{ partner.full }}</span>
                                </span>
                            </template>
                        </li>
                    </ul>
                </div>
            </div>
        </div>

        <div class="footer-base">
            <div class="container-xl footer-base-row">
                <span>© {{ year }} DOST Region IX</span>
                <span>Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors</span>
                <a :href="route('hubs')">Hub map</a>
            </div>
        </div>
    </footer>
</template>

<style scoped>
/* -- Navbar --------------------------------------------------------------- */
/* Exactly --nav-h tall (the /hubs map and scroll offsets use it): no bar padding,
   the logo and its link padding centred inside. */
.site-nav {
    --bs-navbar-padding-y: 0;
    min-height: var(--nav-h);
    background: rgba(247, 243, 234, .94);
    border-bottom: 1px solid var(--hairline);
    backdrop-filter: saturate(1.4) blur(8px);
}

.site-brand {
    display: flex;
    align-items: center;
    margin-right: 1rem;
    padding-block: .375rem;
    border-radius: var(--r-sm);
}
.site-brand-logo { display: block; width: auto; height: 3.25rem; }

.site-nav-toggle {
    border: 1px solid var(--hairline-firm);
    border-radius: var(--r-md);
    padding: .35rem .6rem;
    font-size: 1.35rem;
    line-height: 1;
    color: var(--ink);
}
.site-nav-toggle:focus { box-shadow: none; }

.nav-link {
    font-weight: 600;
    font-size: .9375rem;
    color: var(--ink-soft);
    padding-inline: .7rem !important;
    border-radius: var(--r-pill);
}
.nav-link:hover { color: var(--ink); background: rgba(20, 35, 26, .05); }

@media (max-width: 991.98px) {
    .navbar-nav { padding: .5rem 0 1rem; }
    .nav-link { padding-block: .7rem; border-radius: var(--r-md); }
}

main:focus { outline: none; }

/* -- Footer --------------------------------------------------------------- */
/* The logos are made for a light ground, so the footer is light: they sit on the
   page's own colour, with no tiles. Only the base strip is dark. */
.site-footer {
    background: var(--paper);
    border-top: 1px solid var(--hairline);
    color: var(--ink-soft);
    font-size: .9375rem;
}
.footer-main { padding-block: 4.5rem 3.5rem; }

.footer-logo { display: block; width: auto; height: 6rem; margin-bottom: 1.5rem; }
.footer-text { max-width: 26rem; }

.footer-heading {
    font-family: var(--font-body);
    font-size: .8125rem;
    font-weight: 700;
    letter-spacing: .12em;
    text-transform: uppercase;
    color: var(--gold-ink);   /* 5.7:1 on paper */
    margin-bottom: 1.5rem;
}

.partner-list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 1.75rem;
}
.partner { display: flex; align-items: center; gap: 1rem; }
.partner-logo { flex-shrink: 0; width: 4rem; height: 4rem; object-fit: contain; }
/* The wordmark: its own width, shrinking with the column on phones. */
.partner-logo--wordmark { flex-shrink: 1; width: 26rem; max-width: 100%; height: auto; }
.partner-name { display: block; font-weight: 700; color: var(--ink); }
.partner-full { display: block; font-size: .875rem; }

.footer-base {
    background: var(--leaf-night);
    color: var(--on-dark-soft);
    font-size: .8125rem;
}
.footer-base a { color: var(--on-dark); }
.footer-base-row {
    display: flex;
    flex-wrap: wrap;
    gap: .5rem 1.75rem;
    padding-block: 1.25rem;
}
</style>
