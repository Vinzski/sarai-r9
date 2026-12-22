// Helpers for hub data (resources/js/data/hubs.js). Nothing here needs to
// change when a hub is added.

import { HUB_STATUS } from '@/data/hubs.js';

export function hubStatus(hub) {
    return HUB_STATUS[hub.status] ?? null;
}

// OpenStreetMap's route planner with the hub as the destination; the visitor
// fills in where they start from.
export function directionsUrl(hub) {
    const point = `${hub.lat},${hub.lng}`;
    return `https://www.openstreetmap.org/directions?route=${encodeURIComponent(`;${point}`)}#map=17/${hub.lat}/${hub.lng}`;
}

// Lower-case and strip accents, so "banos" finds "Baños".
function normalize(text) {
    return String(text ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

// Every word of the query must appear in the hub's name, building, address or province.
export function searchHubs(hubs, query) {
    const words = normalize(query).split(/\s+/).filter(Boolean);
    if (!words.length) return hubs;

    return hubs.filter((hub) => {
        const haystack = normalize([hub.name, hub.building, hub.address, hub.province].join(' '));
        return words.every((word) => haystack.includes(word));
    });
}
