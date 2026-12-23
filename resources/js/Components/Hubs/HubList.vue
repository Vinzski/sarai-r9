<script>
import { directionsUrl, hubStatus } from '@/Shared/hubs.js';

export default {
    props: {
        // The hubs to list (already filtered by the search, if any).
        hubs: { type: Array, required: true },
        // How many hubs there are before searching.
        total: { type: Number, required: true },
        selectedId: { type: String, default: null },
        searchable: { type: Boolean, default: false },
        query: { type: String, default: '' },
        // Keeps ids unique when two lists could share a page.
        idPrefix: { type: String, default: 'hubs' },
    },

    emits: ['select', 'update:query'],

    computed: {
        searchId() {
            return `${this.idPrefix}-search`;
        },
        countText() {
            const noun = (n) => `${n} ${n === 1 ? 'hub' : 'hubs'}`;
            if (!this.query.trim()) return noun(this.total);
            return `${this.hubs.length} of ${noun(this.total)} found`;
        },
    },

    watch: {
        // A pin clicked on the map: bring its entry into view inside the list
        // (scrolling only the list, never the page).
        selectedId(id) {
            if (!id) return;
            this.$nextTick(() => {
                const list = this.$refs.list;
                const item = list?.querySelector(`[data-hub-id="${CSS.escape(id)}"]`);
                if (!item || list.scrollHeight <= list.clientHeight) return;
                const top = item.offsetTop; // .hub-items is the offset parent
                if (top < list.scrollTop || top + item.offsetHeight > list.scrollTop + list.clientHeight) {
                    list.scrollTop = top - 8;
                }
            });
        },
    },

    methods: { directionsUrl, hubStatus },
};
</script>

<template>
    <div class="hub-list">
        <div v-if="searchable" class="hub-search">
            <label :for="searchId" class="hub-search-label">Search hubs</label>
            <div class="hub-search-field">
                <i class="ri-search-line" aria-hidden="true"></i>
                <input :id="searchId" type="search" class="form-control" :value="query"
                       placeholder="Hub name, town or province" autocomplete="off"
                       @input="$emit('update:query', $event.target.value)">
            </div>
        </div>

        <p class="hub-count" aria-live="polite">{{ countText }}</p>

        <ul ref="list" class="hub-items">
            <li v-for="hub in hubs" :key="hub.id" :data-hub-id="hub.id" class="hub-item"
                :class="{ 'is-selected': hub.id === selectedId }">
                <button type="button" class="hub-item-main" :aria-pressed="hub.id === selectedId ? 'true' : 'false'"
                        @click="$emit('select', hub.id)">
                    <span v-if="hubStatus(hub)" class="status-badge" :class="`status-badge--${hub.status}`">
                        {{ hubStatus(hub).label }}
                    </span>
                    <span class="hub-item-name"><span class="visually-hidden">Show on map: </span>{{ hub.name }}</span>
                    <span v-if="hub.building" class="hub-item-line">
                        <i class="ri-building-2-line" aria-hidden="true"></i>{{ hub.building }}
                    </span>
                    <span v-if="hub.address" class="hub-item-line">
                        <i class="ri-map-pin-2-line" aria-hidden="true"></i>{{ hub.address }}
                    </span>
                    <span v-if="hub.email" class="hub-item-line">
                        <i class="ri-mail-line" aria-hidden="true"></i>{{ hub.email }}
                    </span>
                    <span v-if="hub.phone" class="hub-item-line">
                        <i class="ri-phone-line" aria-hidden="true"></i>{{ hub.phone }}
                    </span>
                    <span v-if="hub.hours" class="hub-item-line">
                        <i class="ri-time-line" aria-hidden="true"></i>{{ hub.hours }}
                    </span>
                    <span v-if="hubStatus(hub)?.note" class="hub-item-note">{{ hubStatus(hub).note }}</span>
                </button>
                <a :href="directionsUrl(hub)" class="hub-item-directions" target="_blank" rel="noopener">
                    <i class="ri-direction-line" aria-hidden="true"></i>Get directions
                    <span class="visually-hidden">to {{ hub.name }} (opens OpenStreetMap in a new tab)</span>
                </a>
            </li>
        </ul>

        <p v-if="!hubs.length" class="hub-empty">
            No hub matches “{{ query }}”. Try a town or province name.
        </p>
    </div>
</template>

<style scoped>
.hub-list {
    display: flex;
    flex-direction: column;
    min-height: 0;
    height: 100%;
}

.hub-search { margin-bottom: .75rem; }
.hub-search-label { display: block; font-weight: 700; font-size: .875rem; margin-bottom: .35rem; }
.hub-search-field { position: relative; }
.hub-search-field i {
    position: absolute;
    left: .85rem;
    top: 50%;
    transform: translateY(-50%);
    color: var(--ink-faint);
    pointer-events: none;
}
.hub-search-field .form-control {
    padding: .65rem .9rem .65rem 2.4rem;
    border-radius: var(--r-pill);
    border-color: var(--hairline-firm);
    background: var(--paper-card);
    font-size: 1rem;
}
.hub-search-field .form-control:focus { border-color: var(--leaf); box-shadow: 0 0 0 .2rem var(--bs-focus-ring-color); }

.hub-count {
    margin-bottom: .6rem;
    font-size: .8125rem;
    font-weight: 700;
    letter-spacing: .08em;
    text-transform: uppercase;
    color: var(--ink-faint);
}

.hub-items {
    list-style: none;
    margin: 0;
    padding: 0 .25rem 0 0;
    display: grid;
    gap: .6rem;
    align-content: start;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    position: relative;
    scrollbar-width: thin;
}

.hub-item {
    position: relative;
    border: 1px solid var(--hairline);
    border-radius: var(--r-lg);
    background: var(--paper-card);
    transition: border-color .15s, box-shadow .15s;
}
.hub-item:hover { border-color: var(--hairline-firm); }
.hub-item.is-selected {
    border-color: var(--leaf);
    box-shadow: inset 4px 0 0 var(--gold), var(--shadow-soft);
}

.hub-item-main {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: .3rem;
    width: 100%;
    padding: 1rem 1.1rem .4rem 1.25rem;
    border: 0;
    border-radius: var(--r-lg) var(--r-lg) 0 0;
    background: none;
    color: inherit;
    text-align: left;
}
.hub-item-name {
    margin-top: .2rem;
    font-family: var(--font-display);
    font-weight: 700;
    font-size: 1.125rem;
    letter-spacing: -.012em;
    line-height: 1.25;
}
.hub-item-main:hover .hub-item-name { color: var(--leaf); }
.hub-item-line {
    display: flex;
    gap: .45rem;
    font-size: .9375rem;
    color: var(--ink-soft);
    line-height: 1.45;
    overflow-wrap: anywhere;   /* long email addresses */
}
.hub-item-line i { color: var(--leaf); line-height: 1.45; }
.hub-item-note { font-size: .8125rem; color: var(--ink-faint); }

.hub-item-directions {
    display: inline-flex;
    align-items: center;
    gap: .35rem;
    margin: .2rem 1.1rem .9rem 1.25rem;
    font-size: .875rem;
    font-weight: 700;
    color: var(--leaf);
    text-decoration: none;
}
.hub-item-directions:hover { text-decoration: underline; text-underline-offset: 3px; }

.hub-empty { color: var(--ink-soft); }
</style>
