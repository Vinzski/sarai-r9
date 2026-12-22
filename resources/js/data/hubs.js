// =============================================================================
// SARAI Hubs in Region IX
// -----------------------------------------------------------------------------
// Every hub on the map and in the hub lists. To add a hub, add one object to
// `hubs` below; the map, both lists and the search pick it up.
//
//   id        unique, lowercase-with-dashes, e.g. 'pagadian-city'
//   name      the hub's name, shown as its title
//   building  building or office name, or null
//   address   street address, as people would write it
//   province  province or city; used by the search
//   lat, lng  decimal degrees. On openstreetmap.org, right-click the spot and
//             choose "Show address": the coordinates appear on the left.
//   status    'provisional' | 'active' | 'upcoming' (see HUB_STATUS)
//   contact   phone or email, as text, or null
//   hours     opening hours, as text, or null
//
// Unknown? Leave it null: empty fields are hidden, never shown as blanks.
// =============================================================================

export const hubs = [
    {
        id: 'zamboanga-city',
        name: 'SARAI Hub Region IX',
        building: 'MSL Building',
        address: 'Veterans Avenue Extension, Zamboanga City',
        province: 'Zamboanga City',
        lat: 6.9171652,
        lng: 122.0791662,
        status: 'provisional',
        contact: null,
        hours: null,
    },
];

// How each status is labelled on the map and in the lists.
// `note` is a short line shown under the address, if set.
export const HUB_STATUS = {
    provisional: { label: 'Provisional location', note: 'The exact location may still change.' },
    active: { label: 'Active' },
    upcoming: { label: 'Coming soon' },
};

export default hubs;
