<script>
import { hubs } from '@/data/hubs.js';
import { searchHubs } from '@/Shared/hubs.js';
import HubList from '@/Components/Hubs/HubList.vue';
import HubMap from '@/Components/Hubs/HubMap.vue';

export default {
    components: { HubList, HubMap },

    data() {
        return {
            hubs,
            query: '',
            selectedId: null,
        };
    },

    computed: {
        visibleHubs() {
            return searchHubs(this.hubs, this.query);
        },
    },

    watch: {
        // A hub hidden by the search can't stay selected.
        visibleHubs(list) {
            if (this.selectedId && !list.some((hub) => hub.id === this.selectedId)) this.selectedId = null;
        },
    },
};
</script>

<template>
    <div class="hubs-page">
        <header class="hubs-head">
            <p class="eyebrow">Across the Philippines</p>
            <h1 class="hubs-title">SARAI Hub map</h1>
            <p class="hubs-lead">
                There is a SARAI Hub in every DOST region. Pick one to see it on the map, then get
                directions from where you are.
            </p>
        </header>

        <section class="hubs-list" aria-label="Hub list">
            <HubList v-model:query="query" :hubs="visibleHubs" :total="hubs.length" :selected-id="selectedId"
                     searchable id-prefix="hub-map" @select="selectedId = $event" />
        </section>

        <div class="hubs-map">
            <HubMap :hubs="visibleHubs" :selected-id="selectedId" :heading-level="2" @select="selectedId = $event" />
        </div>
    </div>
</template>

<style scoped>
.hubs-page {
    display: grid;
    grid-template-columns: minmax(20rem, 25rem) 1fr;
    grid-template-rows: auto 1fr;
    grid-template-areas:
        'head map'
        'list map';
    height: calc(100vh - var(--nav-h));
    height: calc(100dvh - var(--nav-h));
    min-height: 34rem;
}

.hubs-head,
.hubs-list { border-right: 1px solid var(--hairline); }

.hubs-head {
    grid-area: head;
    padding: 2rem 1.5rem 1.25rem 1.75rem;
}
.hubs-title { font-size: clamp(1.875rem, 3vw, 2.5rem); margin-bottom: .5rem; }
.hubs-lead { color: var(--ink-soft); margin: 0; }
.hubs-head .eyebrow { margin-bottom: .6rem; }

.hubs-list {
    grid-area: list;
    min-height: 0;
    padding: 0 1.25rem 1.5rem 1.75rem;
}

.hubs-map {
    grid-area: map;
    min-height: 0;
    padding: .75rem;
    background: var(--paper-deep);
}

@media (max-width: 991.98px) {
    .hubs-page {
        grid-template-columns: 1fr;
        grid-template-rows: auto;
        grid-template-areas: 'head' 'map' 'list';
        height: auto;
        min-height: 0;
    }
    .hubs-head,
    .hubs-list { border-right: 0; }
    .hubs-head { padding: 1.5rem 1rem 1rem; }
    .hubs-map { height: 60vh; height: 60dvh; min-height: 22rem; padding: 0 1rem; background: none; }
    .hubs-list { padding: 1.25rem 1rem 3rem; }
}
</style>
