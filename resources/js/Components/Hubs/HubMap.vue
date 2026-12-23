<script>
import { hubPinEmblem } from '@/data/site.js';
import { directionsUrl, hubStatus } from '@/Shared/hubs.js';

// A pin: the SARAI emblem on a white disc in a 28 px dark green ring, on an 8 px tip
// that marks the spot.
// Keep in step with .hub-pin-shape and .hub-pin-head below.
const PIN = { width: 28, height: 36 };
// The least space between two pins, side by side or one above the other.
const PIN_GAP = 4;

// Map views, as [[south, west], [north, east]].
const PHILIPPINES = [[4.5, 116.9], [21.1, 126.7]];
// Zamboanga Peninsula: the three Zamboanga provinces, Zamboanga City and Isabela City.
const REGION_IX = [[6.65, 121.85], [8.75, 123.85]];

const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const TILE_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

// How close a hub is shown when picked from a list.
const HUB_ZOOM = 16;

const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (c) => HTML_ESCAPES[c]);

export default {
    props: {
        // The hubs to pin: a search may pass fewer than all of them.
        hubs: { type: Array, required: true },
        selectedId: { type: String, default: null },
        // On the landing page the map must not trap the page's scrolling: the
        // scroll wheel zooms only after a click, and on touch screens one finger
        // scrolls the page while two fingers move the map.
        gestureLock: { type: Boolean, default: false },
        // Level of the popup's hub-name heading, to fit the page's outline.
        headingLevel: { type: Number, default: 3 },
    },

    emits: ['select'],

    data() {
        return {
            state: 'idle',          // idle → loading → ready | error
            wheelLocked: this.gestureLock,
            hint: '',
        };
    },

    created() {
        // Leaflet objects are kept OFF data() on purpose: Vue would wrap them in
        // reactive proxies, which break Leaflet's internals. These plain instance
        // properties are not reactive.
        this.L = null;
        this.leafletMap = null;
        this.markerLayer = null;
        this.leaderLayer = null;    // lines from spread-out pins to their hubs
        this.markers = new Map();   // hub id → L.Marker (marker.home: the hub's own spot)
        this.observers = [];
        this.timers = {};
        this.unmounted = false;
        this.reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        this.touchLocked = this.gestureLock && window.matchMedia('(pointer: coarse)').matches;
    },

    mounted() {
        // Fetch Leaflet only when the map comes near the screen.
        const loader = new IntersectionObserver((entries) => {
            if (entries.some((entry) => entry.isIntersecting)) {
                loader.disconnect();
                this.load();
            }
        }, { rootMargin: '400px 0px' });

        let frame = 0;
        const resizer = new ResizeObserver(() => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => this.leafletMap?.invalidateSize({ debounceMoveend: true }));
        });

        loader.observe(this.$el);
        resizer.observe(this.$refs.canvas);
        this.observers.push(loader, resizer);
    },

    beforeUnmount() {
        this.unmounted = true;
        this.observers.forEach((observer) => observer.disconnect());
        Object.values(this.timers).forEach(clearTimeout);
        if (this.leafletMap) this.leafletMap.remove();
        this.leafletMap = null;
        this.markerLayer = null;
        this.leaderLayer = null;
        this.markers.clear();
    },

    watch: {
        hubs() {
            this.syncMarkers();
        },
        selectedId(id) {
            if (id) this.showHub(id);
            else this.leafletMap?.closePopup();
        },
    },

    methods: {
        async load() {
            if (this.state !== 'idle') return;
            this.state = 'loading';
            try {
                const { default: L } = await import('@/Shared/leaflet.js');
                if (this.unmounted) return;
                this.L = L;
                this.createMap();
                this.state = 'ready';
            } catch (error) {
                this.state = 'error';
                console.error('The hub map could not load.', error);
            }
        },

        createMap() {
            const L = this.L;
            const canvas = this.$refs.canvas;
            const animate = !this.reduceMotion;

            const map = L.map(canvas, {
                zoomControl: false,
                zoomSnap: 0.5,
                minZoom: 4,
                maxZoom: 18,
                maxBounds: [[-2, 108], [27, 136]],
                maxBoundsViscosity: 0.7,
                scrollWheelZoom: !this.gestureLock,
                dragging: !this.touchLocked,
                zoomAnimation: animate,
                fadeAnimation: animate,
                markerZoomAnimation: animate,
            });
            this.leafletMap = map;

            L.control.zoom({ position: 'topright' }).addTo(map);
            L.tileLayer(TILE_URL, { maxZoom: 19, attribution: TILE_ATTRIBUTION }).addTo(map);
            map.fitBounds(PHILIPPINES, { animate: false });

            this.leaderLayer = L.layerGroup().addTo(map);
            this.markerLayer = L.layerGroup().addTo(map);
            this.syncMarkers();
            map.on('resize', this.fitPopups);
            map.on('zoomend', this.spreadPins);

            if (this.gestureLock) {
                canvas.addEventListener('wheel', this.onWheel, { passive: true });
                canvas.addEventListener('click', this.unlockWheel);
            }
            if (this.touchLocked) {
                canvas.addEventListener('touchmove', this.onTouchMove, { passive: true });
            }

            if (this.selectedId) this.showHub(this.selectedId);
        },

        // -- Markers ---------------------------------------------------------
        // Popups are 300 px wide, narrower when the map is too small for that. The width is
        // fixed: Leaflet's own measuring (white-space: nowrap) is undone by `text-wrap` on p
        // and headings, which made every popup its narrowest.
        popupWidths() {
            const width = Math.max(180, Math.min(300, this.leafletMap.getSize().x - 64));
            return { minWidth: width, maxWidth: width };
        },

        fitPopups() {
            const widths = this.popupWidths();
            for (const marker of this.markers.values()) {
                const popup = marker.getPopup();
                Object.assign(popup.options, widths);
                if (popup.isOpen()) popup.update();
            }
        },

        syncMarkers() {
            if (!this.leafletMap) return;
            const wanted = new Set(this.hubs.map((hub) => hub.id));

            for (const [id, marker] of this.markers) {
                if (!wanted.has(id)) {
                    this.markerLayer.removeLayer(marker);
                    this.markers.delete(id);
                }
            }
            for (const hub of this.hubs) {
                if (!this.markers.has(hub.id)) this.markers.set(hub.id, this.createMarker(hub));
            }
            this.spreadPins();
        },

        // -- Pins that would touch -------------------------------------------
        // Far out, nearby hubs' pins would overlap (NCR's and MIMAROPA's are 370 m apart).
        // At each zoom, pins that would touch are nudged apart, each only as far as it must,
        // with a thin line back to a dot on its hub's spot. Zoomed in far enough, every pin
        // sits on its hub. Popups, lists and directions always use the hub's own spot.
        spreadPins() {
            const map = this.leafletMap;
            if (!map) return;
            const pins = [...this.markers.values()].map((marker) => {
                const home = map.latLngToLayerPoint(marker.home);
                return { marker, home, x: home.x, y: home.y };
            });

            // Push each touching pair apart along the axis they overlap least, half each,
            // and go round again until no pair touches.
            const reach = { x: PIN.width + PIN_GAP, y: PIN.height + PIN_GAP };
            for (let round = 0; round < 200; round++) {
                let moved = false;
                for (let i = 0; i < pins.length; i++) {
                    for (let j = i + 1; j < pins.length; j++) {
                        const a = pins[i];
                        const b = pins[j];
                        const over = { x: reach.x - Math.abs(b.x - a.x), y: reach.y - Math.abs(b.y - a.y) };
                        if (over.x <= 0 || over.y <= 0) continue;
                        const axis = over.x <= over.y ? 'x' : 'y';
                        const away = b[axis] >= a[axis] ? 1 : -1;
                        a[axis] -= (away * over[axis]) / 2;
                        b[axis] += (away * over[axis]) / 2;
                        moved = true;
                    }
                }
                if (!moved) break;
            }

            this.leaderLayer.clearLayers();
            for (const { marker, home, x, y } of pins) {
                const nudged = Math.hypot(x - home.x, y - home.y) > 0.5;
                const spot = nudged ? map.layerPointToLatLng([x, y]) : marker.home;
                if (!marker.getLatLng().equals(spot)) marker.setLatLng(spot);
                if (!nudged) continue;
                const line = { interactive: false, weight: 1.5 };
                this.L.polyline([marker.home, spot], { ...line, className: 'hub-leader' }).addTo(this.leaderLayer);
                this.L.circleMarker(marker.home, { ...line, className: 'hub-leader-dot', radius: 3 }).addTo(this.leaderLayer);
            }
        },

        createMarker(hub) {
            const L = this.L;
            const status = hubStatus(hub);
            const marker = L.marker([hub.lat, hub.lng], {
                icon: this.pinIcon(hub),
                title: hub.name,
                keyboard: true,
                riseOnHover: true,
            });
            // Where the hub is. The marker itself may sit off it for a while (spreadPins).
            marker.home = L.latLng(hub.lat, hub.lng);

            marker.bindPopup(() => this.popupHtml(hub), {
                className: 'hub-popup',
                ...this.popupWidths(),
                autoPanPadding: [24, 24],
                // Keep the popup clear of the view buttons in the top-left corner.
                autoPanPaddingTopLeft: [24, 64],
            });

            marker.on('add', () => {
                const pin = marker.getElement();
                pin?.setAttribute('aria-label', `${hub.name}${status ? `, ${status.label}` : ''}. Show details.`);
            });
            // The picked pin grows a little: draw it above its neighbours.
            marker.on('popupopen', () => {
                marker.getElement()?.classList.add('is-active');
                marker.setZIndexOffset(1000);
                this.$emit('select', hub.id);
            });
            marker.on('popupclose', () => {
                marker.getElement()?.classList.remove('is-active');
                marker.setZIndexOffset(0);
                if (this.selectedId === hub.id) this.$emit('select', null);
            });

            return marker.addTo(this.markerLayer);
        },

        pinIcon(hub) {
            return this.L.divIcon({
                // Replaces Leaflet's default white square (`leaflet-div-icon`).
                className: `hub-pin hub-pin--${hub.status || 'none'}`,
                html: `
                    <span class="hub-pin-pulse"></span>
                    <span class="hub-pin-shape">
                        <span class="hub-pin-head">
                            <img class="hub-pin-emblem" src="${hubPinEmblem.src}" width="${hubPinEmblem.width}"
                                 height="${hubPinEmblem.height}" alt="" draggable="false">
                        </span>
                    </span>`,
                iconSize: [PIN.width, PIN.height],
                iconAnchor: [PIN.width / 2, PIN.height],
                popupAnchor: [0, -(PIN.height - 2)],
            });
        },

        popupHtml(hub) {
            const status = hubStatus(hub);
            const h = `h${Math.min(Math.max(this.headingLevel, 2), 6)}`;
            // `href` makes the line a link (mailto:, tel:).
            const line = (icon, text, href = null) => {
                if (!text) return '';
                const content = href ? `<a href="${escapeHtml(href)}">${escapeHtml(text)}</a>` : escapeHtml(text);
                return `<p class="hub-popup-line"><i class="${icon}" aria-hidden="true"></i><span>${content}</span></p>`;
            };

            return `
                <div class="hub-popup-body">
                    ${status ? `<span class="status-badge status-badge--${escapeHtml(hub.status)}">${escapeHtml(status.label)}</span>` : ''}
                    <${h} class="hub-popup-title">${escapeHtml(hub.name)}</${h}>
                    ${line('ri-building-2-line', hub.building)}
                    ${line('ri-map-pin-2-line', hub.address)}
                    ${line('ri-mail-line', hub.email, hub.email && `mailto:${hub.email}`)}
                    ${line('ri-phone-line', hub.phone, hub.phone && `tel:${hub.phone.replace(/[^\d+]/g, '')}`)}
                    ${line('ri-time-line', hub.hours)}
                    ${status?.note ? `<p class="hub-popup-note">${escapeHtml(status.note)}</p>` : ''}
                    <a class="hub-popup-directions" href="${escapeHtml(directionsUrl(hub))}" target="_blank" rel="noopener">
                        <i class="ri-direction-line" aria-hidden="true"></i>Get directions
                        <span class="visually-hidden">(opens OpenStreetMap in a new tab)</span>
                    </a>
                </div>`;
        },

        // -- Moving the map --------------------------------------------------
        // The map opens on the whole Philippines and stays there until the visitor moves it.
        showView(bounds) {
            if (!this.leafletMap) return;
            if (this.reduceMotion) this.leafletMap.fitBounds(bounds, { animate: false });
            else this.leafletMap.flyToBounds(bounds, { duration: 1.6 });
        },
        showPhilippines() { this.showView(PHILIPPINES); },
        showRegion() { this.showView(REGION_IX); },

        // Fly to a hub picked from a list and open its popup.
        showHub(id) {
            const marker = this.markers.get(id);
            const map = this.leafletMap;
            if (!marker || !map || marker.isPopupOpen()) return;

            this.bringIntoView();

            const target = marker.home;
            const zoom = Math.max(map.getZoom(), HUB_ZOOM);
            const open = () => { if (this.markers.get(id) === marker && !marker.isPopupOpen()) marker.openPopup(); };
            const alreadyThere = map.getZoom() === zoom && map.distance(map.getCenter(), target) < 5;

            if (this.reduceMotion || alreadyThere) {
                map.setView(target, zoom, { animate: false });
                open();
                return;
            }
            map.once('moveend', open);
            map.flyTo(target, zoom, { duration: 1.4 });
        },

        // On phones the list sits under the map: scroll the map back up when a hub is picked.
        bringIntoView() {
            const box = this.$el.getBoundingClientRect();
            if (box.top >= 0 && box.bottom <= window.innerHeight) return;
            this.$el.scrollIntoView({ behavior: this.reduceMotion ? 'auto' : 'smooth', block: 'center' });
        },

        // -- Gesture lock (landing page) -------------------------------------
        onWheel() {
            if (this.wheelLocked) this.showHint('Click the map to zoom with the scroll wheel');
        },
        unlockWheel() {
            if (!this.wheelLocked || !this.leafletMap) return;
            this.wheelLocked = false;
            this.leafletMap.scrollWheelZoom.enable();
            this.hint = '';
        },
        onTouchMove(event) {
            if (event.touches.length === 1) this.showHint('Use two fingers to move the map');
        },
        showHint(text) {
            this.hint = text;
            clearTimeout(this.timers.hint);
            this.timers.hint = setTimeout(() => { this.hint = ''; }, 1800);
        },
    },
};
</script>

<template>
    <div class="hub-map" :class="`is-${state}`">
        <!-- Leaflet owns everything inside this element: keep its attributes static. -->
        <div ref="canvas" class="hub-map-canvas" role="region"
             aria-label="Map of SARAI Hubs. Use the arrow keys to move the map, and plus or minus to zoom."></div>

        <div v-if="state !== 'ready'" class="hub-map-placeholder">
            <p v-if="state === 'error'" class="hub-map-message">
                <i class="ri-error-warning-line" aria-hidden="true"></i>
                The map could not load. Every hub's address is in the list.
            </p>
            <p v-else class="hub-map-message">
                <span class="spinner-border spinner-border-sm" aria-hidden="true"></span>
                Loading the map…
            </p>
        </div>

        <div class="hub-map-views" role="group" aria-label="Map view">
            <!-- "View" drops on narrow screens so both buttons fit on one row. -->
            <button type="button" class="map-chip" aria-label="View Philippines" :disabled="state !== 'ready'" @click="showPhilippines">
                <i class="ri-earth-line" aria-hidden="true"></i><span><span class="map-chip-verb">View </span>Philippines</span>
            </button>
            <button type="button" class="map-chip" aria-label="View Region IX" :disabled="state !== 'ready'" @click="showRegion">
                <i class="ri-focus-3-line" aria-hidden="true"></i><span><span class="map-chip-verb">View </span>Region IX</span>
            </button>
        </div>

        <p class="hub-map-hint" :class="{ show: hint }" aria-hidden="true">{{ hint }}</p>
    </div>
</template>

<style scoped>
.hub-map {
    position: relative;
    height: 100%;
    min-height: 20rem;
    overflow: hidden;
    border-radius: var(--r-lg);
    background: var(--leaf-mist);
    box-shadow: 0 0 0 1px var(--hairline);
    isolation: isolate;
}
.hub-map-canvas {
    position: absolute;
    inset: 0;
    /* Own stacking context: Leaflet's panes (z-index 400–1000) stay below the
       view buttons and hint layered on top of the map. */
    z-index: 0;
    font-family: var(--font-body);
    background: var(--leaf-mist);
}

/* -- Before Leaflet arrives: a survey grid, not a blank box --------------- */
.hub-map-placeholder {
    position: absolute;
    inset: 0;
    z-index: 2;
    display: grid;
    place-items: center;
    background:
        linear-gradient(var(--hairline) 1px, transparent 1px) 0 0 / 48px 48px,
        linear-gradient(90deg, var(--hairline) 1px, transparent 1px) 0 0 / 48px 48px,
        var(--leaf-mist);
}
.hub-map-message {
    display: inline-flex;
    align-items: center;
    gap: .6rem;
    margin: 0;
    padding: .6rem 1rem;
    border-radius: var(--r-pill);
    background: var(--paper-card);
    box-shadow: var(--shadow-soft);
    font-size: .9375rem;
    font-weight: 600;
    color: var(--ink-soft);
}
.is-error .hub-map-message { color: var(--ink); }

/* -- View buttons ---------------------------------------------------------- */
.hub-map-views {
    position: absolute;
    top: .75rem;
    left: .75rem;
    z-index: 3;
    display: flex;
    flex-wrap: wrap;
    gap: .4rem;
    max-width: calc(100% - 4.5rem);
}
.map-chip {
    display: inline-flex;
    align-items: center;
    gap: .4rem;
    padding: .45rem .8rem;
    border: 1px solid var(--hairline-firm);
    border-radius: var(--r-pill);
    background: var(--paper-card);
    box-shadow: 0 1px 3px rgba(20, 35, 26, .12);
    font-size: .8125rem;
    font-weight: 700;
    color: var(--ink);
    transition: background .15s, border-color .15s;
}
.map-chip i { color: var(--leaf); font-size: 1rem; }
.map-chip:hover:not(:disabled) { border-color: var(--leaf); background: #fff; }
.map-chip:disabled { opacity: .6; }

/* -- "Click the map to zoom" hint ------------------------------------------ */
.hub-map-hint {
    position: absolute;
    inset: 0;
    z-index: 4;
    display: grid;
    place-items: center;
    margin: 0;
    padding: 1rem;
    background: rgba(12, 38, 21, .55);
    color: #fff;
    font-weight: 700;
    font-size: 1.0625rem;
    text-align: center;
    pointer-events: none;
    opacity: 0;
    transition: opacity .25s ease;
}
.hub-map-hint.show { opacity: 1; }

/* =============================================================================
   Leaflet's own DOM (created outside Vue, so reached with :deep)
   ========================================================================== */
.hub-map :deep(.leaflet-container) { font: inherit; background: var(--leaf-mist); }
.hub-map :deep(.leaflet-container:focus-visible) { outline: 3px solid var(--gold); outline-offset: -3px; }

.hub-map :deep(.leaflet-bar) {
    border: 1px solid var(--hairline-firm);
    border-radius: var(--r-md);
    box-shadow: 0 1px 3px rgba(20, 35, 26, .12);
    overflow: hidden;
}
.hub-map :deep(.leaflet-bar a) {
    width: 2.25rem;
    height: 2.25rem;
    line-height: 2.25rem;
    color: var(--ink);
    background: var(--paper-card);
}
.hub-map :deep(.leaflet-bar a:hover) { background: #fff; color: var(--leaf); }
.hub-map :deep(.leaflet-control-attribution) {
    background: rgba(255, 253, 248, .9);
    color: var(--ink-soft);
    font-size: .6875rem;
    padding: 1px 6px;
}
.hub-map :deep(.leaflet-control-attribution a) { color: var(--leaf); }

/* -- Pin ----------------------------------------------------------------- */
.hub-map :deep(.hub-pin) { background: none; border: 0; }
/* 28 × 36 px, the size PIN gives Leaflet: the disc on top, the tip below it. */
.hub-map :deep(.hub-pin-shape) {
    position: relative;
    display: block;
    width: 28px;
    height: 36px;
    filter: drop-shadow(0 2px 3px rgba(12, 38, 21, .45));
    transform-origin: 50% 100%;
    transition: transform .2s var(--ease-out);
}
/* The emblem on its own white disc, in a dark green ring (the 3 px of padding):
   the ring keeps the pin clear against the map's pale land and sea. */
.hub-map :deep(.hub-pin-head) {
    position: absolute;
    z-index: 1;
    top: 0;
    left: 0;
    width: 28px;
    height: 28px;
    padding: 3px;
    border-radius: 50%;
    background: var(--leaf);
    transition: background-color .2s;
}
.hub-map :deep(.hub-pin-emblem) {
    display: block;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    background: #fff;
}
/* The tip: a small triangle under the disc, its point on the hub. */
.hub-map :deep(.hub-pin-shape::after) {
    content: '';
    position: absolute;
    left: 50%;
    bottom: 0;
    margin-left: -6px;
    border-style: solid;
    border-width: 10px 6px 0;
    border-color: var(--leaf) transparent transparent;
    transition: border-color .2s;
}
.hub-map :deep(.hub-pin--upcoming .hub-pin-emblem) { filter: grayscale(1); opacity: .75; }

.hub-map :deep(.hub-pin:hover .hub-pin-shape),
.hub-map :deep(.hub-pin:focus-visible .hub-pin-shape),
.hub-map :deep(.hub-pin.is-active .hub-pin-shape) { transform: scale(1.2); }
/* Picked or focused: the ring and tip turn gold. */
.hub-map :deep(.hub-pin.is-active .hub-pin-head),
.hub-map :deep(.hub-pin:focus-visible .hub-pin-head) { background: var(--gold); }
.hub-map :deep(.hub-pin.is-active .hub-pin-shape::after),
.hub-map :deep(.hub-pin:focus-visible .hub-pin-shape::after) { border-top-color: var(--gold); }
.hub-map :deep(.hub-pin:focus-visible) { outline: none; }
.hub-map :deep(.hub-pin:focus-visible .hub-pin-head) { box-shadow: 0 0 0 2px var(--leaf-deep); }

/* Spread-out pins: a thin line from each to a dot on its hub's spot. */
.hub-map :deep(.hub-leader) { stroke: var(--leaf-deep); stroke-opacity: .75; }
.hub-map :deep(.hub-leader-dot) { stroke: var(--paper-card); stroke-opacity: 1; fill: var(--leaf-deep); fill-opacity: 1; }

/* A slow ring on the ground under the pin. */
.hub-map :deep(.hub-pin-pulse) {
    position: absolute;
    left: 50%;
    bottom: -2px;
    width: 24px;
    height: 10px;
    margin-left: -12px;
    border-radius: 50%;
    border: 2px solid var(--gold);
    opacity: 0;
    animation: hub-pulse 2.8s ease-out infinite;
}
.hub-map :deep(.hub-pin--upcoming .hub-pin-pulse) { display: none; }

@keyframes hub-pulse {
    0%   { transform: scale(.35); opacity: .9; }
    70%  { opacity: 0; }
    100% { transform: scale(1.9); opacity: 0; }
}

/* -- Popup --------------------------------------------------------------- */
.hub-map :deep(.hub-popup .leaflet-popup-content-wrapper) {
    border-radius: var(--r-lg);
    background: var(--paper-card);
    color: var(--ink);
    box-shadow: var(--shadow-pop);
    padding: 0;
}
.hub-map :deep(.hub-popup .leaflet-popup-content) { margin: 0; font-size: .9375rem; line-height: 1.5; }
.hub-map :deep(.hub-popup .leaflet-popup-tip) { background: var(--paper-card); }
.hub-map :deep(.hub-popup a.leaflet-popup-close-button) {
    top: .5rem;
    right: .5rem;
    width: 2rem;
    height: 2rem;
    font: 700 1.4rem/2rem var(--font-body);
    color: var(--ink-soft);
    border-radius: 50%;
}
.hub-map :deep(.hub-popup a.leaflet-popup-close-button:hover) { background: var(--paper-deep); color: var(--ink); }

.hub-map :deep(.hub-popup-body) {
    padding: 1.1rem 1.25rem 1.2rem;
    border-top: 4px solid var(--gold);
    border-radius: var(--r-lg);
}
.hub-map :deep(.hub-popup-body > .status-badge) { margin-right: 2.25rem; }  /* clear of the close button */
.hub-map :deep(.hub-popup-title) {
    margin: .6rem 2rem .6rem 0;
    font-size: 1.1875rem;
    color: var(--ink);
}
.hub-map :deep(.hub-popup-line) {
    display: flex;
    gap: .5rem;
    margin: 0 0 .3rem;
    color: var(--ink-soft);
}
.hub-map :deep(.hub-popup-line span) { min-width: 0; overflow-wrap: anywhere; }  /* long email addresses */
/* At least 24 px tall to tap (WCAG 2.5.8), without moving the lines apart or overlapping. */
.hub-map :deep(.hub-popup-line a) {
    display: inline-block;
    padding-block: .125rem;
    margin-block: -.125rem;
    color: var(--leaf);
    text-underline-offset: 2px;
}
.hub-map :deep(.hub-popup-line i) { color: var(--leaf); font-size: 1rem; line-height: 1.45; }
.hub-map :deep(.hub-popup-note) { margin: .5rem 0 0; font-size: .8125rem; color: var(--ink-faint); }
.hub-map :deep(.hub-popup-directions) {
    display: inline-flex;
    align-items: center;
    gap: .4rem;
    margin-top: .9rem;
    padding: .5rem .95rem;
    border-radius: var(--r-pill);
    background: var(--leaf);
    color: #fff;
    font-weight: 700;
    font-size: .875rem;
    text-decoration: none;
}
.hub-map :deep(.hub-popup-directions:hover) { background: var(--leaf-strong); color: #fff; }

@media (max-width: 575.98px) {
    .map-chip { padding: .4rem .65rem; font-size: .75rem; }
    .map-chip-verb { display: none; }
}
</style>
