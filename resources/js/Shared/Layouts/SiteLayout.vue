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
        // Title and description from the page's controller (PageController).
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

    watch: {
        '$page.url'() {
            this.navOpen = false;
        },
    },

    methods: {
        // On the landing page a section link only scrolls; elsewhere it visits the page first.
        sectionLinkTag() {
            return this.onHome ? 'a' : 'Link';
        },
        sectionHref(id) {
            return this.onHome ? `#${id}` : `${route('home')}#${id}`;
        },
    },
};
</script>

<template>
    <Head :title="meta.title">
        <meta head-key="description" name="description" :content="meta.description">
    </Head>

    <a class="skip-link" href="#main">Skip to main content</a>

    <!-- The header is the banner landmark; BNavbar renders the <nav> inside it. -->
    <header class="sticky-top">
        <BNavbar toggleable="lg" container="xl" class="site-nav" aria-label="Main">
            <Link :href="route('home')" class="navbar-brand site-brand">
                <span class="logo-tile site-brand-logo"><img :src="brandLogo" alt="" width="36" height="36"></span>
                <span class="site-brand-text">
                    <span class="site-brand-name">SARAI Region IX</span>
                    <span class="site-brand-sub">DOST Zamboanga Peninsula</span>
                </span>
            </Link>

            <button type="button" class="navbar-toggler site-nav-toggle" aria-controls="site-nav-links"
                    :aria-expanded="navOpen ? 'true' : 'false'" @click="navOpen = !navOpen">
                <i :class="navOpen ? 'ri-close-line' : 'ri-menu-line'" aria-hidden="true"></i>
                <span class="visually-hidden">{{ navOpen ? 'Close menu' : 'Open menu' }}</span>
            </button>

            <BCollapse id="site-nav-links" v-model="navOpen" is-nav>
                <ul class="navbar-nav ms-lg-auto align-items-lg-center gap-lg-1">
                    <li v-for="link in sectionLinks" :key="link.id" class="nav-item">
                        <component :is="sectionLinkTag()" class="nav-link" :href="sectionHref(link.id)"
                                   @click="navOpen = false">
                            {{ link.label }}
                        </component>
                    </li>
                    <li class="nav-item ms-lg-2 mt-2 mt-lg-0">
                        <Link :href="route('hubs')" class="btn btn-primary btn-sm" :aria-current="onHubs ? 'page' : null">
                            <i class="ri-map-pin-2-line" aria-hidden="true"></i>Hub map
                        </Link>
                    </li>
                </ul>
            </BCollapse>
        </BNavbar>
    </header>

    <main id="main" tabindex="-1">
        <slot />
    </main>

    <footer class="site-footer">
        <div class="container-xl">
            <div class="row gx-4 gy-5">
                <div class="col-lg-5">
                    <p class="footer-title">SARAI Region IX</p>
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
                            <span class="logo-tile partner-logo">
                                <img :src="partner.logo" :alt="partner.name" width="56" height="56" loading="lazy">
                            </span>
                            <span>
                                <span class="partner-name">{{ partner.name }}</span>
                                <span class="partner-full">{{ partner.full }}</span>
                            </span>
                        </li>
                    </ul>
                </div>
            </div>

            <div class="footer-base">
                <span>© {{ year }} DOST Region IX</span>
                <span>Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors</span>
                <Link :href="route('hubs')">Hub map</Link>
            </div>
        </div>
    </footer>
</template>

<style scoped>
/* -- Navbar --------------------------------------------------------------- */
.site-nav {
    min-height: var(--nav-h);
    background: rgba(247, 243, 234, .94);
    border-bottom: 1px solid var(--hairline);
    backdrop-filter: saturate(1.4) blur(8px);
}

.site-brand {
    display: flex;
    align-items: center;
    gap: .7rem;
    margin-right: 1rem;
    color: var(--ink);
}
.site-brand:hover { color: var(--ink); }
.site-brand-logo { width: 2.5rem; height: 2.5rem; box-shadow: 0 0 0 1px var(--hairline); }
.site-brand-text { display: flex; flex-direction: column; line-height: 1.15; }
.site-brand-name {
    font-family: var(--font-display);
    font-weight: 800;
    font-size: 1.125rem;
    letter-spacing: -.02em;
}
.site-brand-sub { font-size: .75rem; color: var(--ink-soft); letter-spacing: .01em; }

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
.site-footer {
    background: var(--leaf-night);
    color: var(--on-dark-soft);
    padding: 4.5rem 0 2rem;
    font-size: .9375rem;
}
.site-footer a { color: var(--on-dark); }
.site-footer .arrow-link { color: var(--gold); }

.footer-title {
    font-family: var(--font-display);
    font-weight: 800;
    font-size: 1.5rem;
    letter-spacing: -.02em;
    color: var(--on-dark);
    margin-bottom: .75rem;
}
.footer-text { max-width: 26rem; }

.footer-heading {
    font-family: var(--font-body);
    font-size: .8125rem;
    font-weight: 700;
    letter-spacing: .12em;
    text-transform: uppercase;
    color: var(--gold);
    margin-bottom: 1.25rem;
}

.partner-list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 1.25rem;
}
.partner { display: flex; align-items: center; gap: 1rem; }
.partner-logo { width: 3.5rem; height: 3.5rem; }
.partner-name { display: block; font-weight: 700; color: var(--on-dark); }
.partner-full { display: block; font-size: .875rem; }

.footer-base {
    display: flex;
    flex-wrap: wrap;
    gap: .5rem 1.75rem;
    margin-top: 3.5rem;
    padding-top: 1.5rem;
    border-top: 1px solid var(--hairline-dark);
    font-size: .8125rem;
}
</style>
