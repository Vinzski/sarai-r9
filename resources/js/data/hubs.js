// =============================================================================
// SARAI Hubs: one in each DOST region
// -----------------------------------------------------------------------------
// Every hub on the map and in the hub lists. To add a hub, add one object to
// `hubs` below; the map, both lists and the search pick it up. Region IX comes
// first: this is its site.
//
//   id        unique, lowercase-with-dashes, e.g. 'region-ix'
//   name      the hub's name, shown as its title
//   building  building or office name, or null
//   address   street address, as people would write it
//   province  province, city and region names the search should find (not shown)
//   lat, lng  decimal degrees. On openstreetmap.org, right-click the spot and
//             choose "Show address": the coordinates appear on the left.
//   status    'provisional' | 'active' | 'upcoming' (see HUB_STATUS), or null for no badge
//   email     the hub's own email address, or null
//   phone     the hub's own phone or hotline, as text, or null
//   hours     opening hours, as text, or null
//
// Unknown? Leave it null: empty fields are hidden, never shown as blanks.
// Only the hub's or office's own contacts belong here, never a staff member's.
//
// Source: SARAI CeNTRO "SARAI Regional Hub Database" (for review), December 2026.
// Where it gives no separate hub address, the hub is at the DOST Regional Office,
// at the office coordinates it gives. Regions VI, X, XI and XII give a separate hub
// address but no coordinates: those were looked up on OpenStreetMap from the address.
// =============================================================================

export const hubs = [
    {
        id: 'region-ix',
        name: 'SARAI Hub Region IX',
        building: 'DOST Regional Office No. IX',
        address: 'Captain F. Marcos Road corner General Vicente Alvarez Street, Pettit Barracks, Barangay Zone IV, Zamboanga City',
        province: 'Zamboanga City, Zamboanga del Sur, Zamboanga Peninsula',
        lat: 6.903473,
        lng: 122.079724,
        status: null,
        email: 'sarai.dostix@gmail.com',
        phone: null,
        hours: null,
    },
    {
        id: 'region-i',
        name: 'SARAI Hub Region I',
        building: 'DOST Regional Office No. I',
        address: 'DMMMSU-MLU Campus, City of San Fernando, La Union 2500',
        province: 'La Union, Ilocos Region',
        lat: 16.606832,
        lng: 120.316836,
        status: null,
        email: 'sarai@region1.dost.gov.ph',
        phone: null,
        hours: null,
    },
    {
        id: 'region-ii',
        name: 'SARAI Hub Region II',
        building: 'DOST Regional Office No. II',
        address: 'Regional Government Center, Dalan na Paccurofon corner Matunung Street, Carig Sur, Tuguegarao City, Cagayan 3500',
        province: 'Cagayan, Cagayan Valley',
        lat: 17.652191,
        lng: 121.752910,
        status: null,
        email: 'sarairegionalhub02@gmail.com',
        phone: null,
        hours: null,
    },
    {
        id: 'region-iii',
        name: 'SARAI Hub Region III',
        building: 'DOST Regional Office No. III',
        address: 'Maagap Street, Diosdado Macapagal Government Center, Maimpis, City of San Fernando, Pampanga 2000',
        province: 'Pampanga, Central Luzon',
        lat: 15.065618,
        lng: 120.667455,
        status: null,
        email: 'saraicentro3@ro3.dost.gov.ph',
        phone: null,
        hours: null,
    },
    {
        id: 'calabarzon',
        name: 'SARAI Hub CALABARZON',
        building: 'DOST CALABARZON, Regional Science and Technology Center',
        address: 'Jamboree Road, Barangay Timugan, Los Baños, Laguna 4030',
        province: 'Laguna, CALABARZON, Region IV-A',
        lat: 14.165521,
        lng: 121.215786,
        status: null,
        email: 'dostr4a.sarai@gmail.com',
        phone: null,
        hours: null,
    },
    {
        id: 'mimaropa',
        name: 'SARAI Hub MIMAROPA',
        building: 'DOST MIMAROPA, 4th Floor, DOST-PTRI Building',
        address: 'General Santos Avenue, Bicutan, Taguig City',
        province: 'Taguig, Metro Manila, MIMAROPA, Region IV-B',
        lat: 14.487250,
        lng: 121.047973,
        status: null,
        email: 'sarai.dost4b@gmail.com',
        phone: null,
        hours: null,
    },
    {
        id: 'region-v',
        name: 'SARAI Hub Region V',
        building: 'APAO Building',
        address: 'Maharlika Highway, Cabagnan, Camalig, Albay 4502',
        province: 'Albay, Bicol Region',
        lat: 13.182696,
        lng: 123.674053,
        status: null,
        email: 'projectsaraibicol@gmail.com',
        phone: null,
        hours: null,
    },
    {
        id: 'region-vi',
        name: 'SARAI Hub Region VI',
        building: '3rd Floor, BINHI TBI Building, West Visayas State University',
        address: 'La Paz, Iloilo City',
        province: 'Iloilo, Western Visayas',
        // OpenStreetMap: West Visayas State University.
        lat: 10.713611,
        lng: 122.562499,
        status: null,
        email: 'projectsarai.region6@gmail.com',
        phone: null,
        hours: null,
    },
    {
        id: 'region-vii',
        name: 'SARAI Hub Region VII',
        building: 'DOST Regional Office No. VII, S&T Complex',
        address: 'Sudlon, Lahug, Cebu City 6000',
        province: 'Cebu, Central Visayas',
        lat: 10.325829,
        lng: 123.897567,
        status: null,
        email: 'saraicentror7@gmail.com',
        phone: null,
        hours: null,
    },
    {
        id: 'region-viii',
        name: 'SARAI Hub Region VIII',
        building: 'DOST Regional Office No. VIII',
        address: 'Government Center Road Network, Pawing, Palo, Leyte 6501',
        province: 'Leyte, Eastern Visayas',
        lat: 11.179339,
        lng: 125.003714,
        status: null,
        email: null,
        phone: null,
        hours: null,
    },
    {
        id: 'region-x',
        name: 'SARAI Hub Region X',
        building: null,
        address: 'Vicente Neri Street, Barangay 9, Malaybalay City, Bukidnon',
        province: 'Bukidnon, Northern Mindanao',
        // OpenStreetMap: Vicente Neri Street, Barangay 9.
        lat: 8.152963,
        lng: 125.132552,
        status: null,
        email: 'sarai.normin@region10.dost.gov.ph',
        phone: '(088) 813 5463',
        hours: null,
    },
    {
        id: 'region-xi',
        name: 'SARAI Hub Region XI',
        building: 'SenTro Mindanaw',
        address: 'Barangay Bago Oshiro, Tugbok District, Davao City',
        province: 'Davao City, Davao Region',
        // OpenStreetMap: SenTro Mindanaw.
        lat: 7.076220,
        lng: 125.498518,
        status: null,
        email: 'sarai@region11.dost.gov.ph',
        phone: '(082) 227 1313',
        hours: null,
    },
    {
        id: 'region-xii',
        name: 'SARAI Hub Region XII',
        building: 'USMARDC Building, University of Southern Mindanao',
        address: 'Kabacan, Cotabato',
        province: 'Cotabato, SOCCSKSARGEN',
        // OpenStreetMap: University of Southern Mindanao.
        lat: 7.116640,
        lng: 124.833743,
        status: null,
        email: 'saraidost12@gmail.com',
        phone: null,
        hours: null,
    },
    {
        id: 'caraga',
        name: 'SARAI Hub Caraga',
        building: 'DOST Caraga, Caraga State University Campus',
        address: 'Barangay Ampayon, Butuan City 8600',
        province: 'Agusan del Norte, Caraga, Region XIII',
        lat: 8.953280,
        lng: 125.598259,
        status: null,
        email: 'saraicaraga@gmail.com',
        phone: '0948 615 6817',
        hours: null,
    },
    {
        id: 'cordillera',
        name: 'SARAI Hub Cordillera',
        building: 'DOST-CAR Annex, BSU Compound',
        address: 'Strawberry Farm Road, Km. 6, La Trinidad, Benguet 2601',
        province: 'Benguet, Cordillera Administrative Region, CAR',
        lat: 16.461019,
        lng: 120.588336,
        status: null,
        email: 'sarai.dostcordillera@gmail.com',
        phone: null,
        hours: null,
    },
    {
        id: 'ncr',
        name: 'SARAI Hub NCR',
        building: 'DOST-NCR Building, DOST Compound',
        address: 'General Santos Avenue, Bicutan, Taguig City 1631',
        province: 'Taguig, Metro Manila, National Capital Region',
        lat: 14.490656,
        lng: 121.048271,
        status: null,
        email: 'projectsarai@ncr.dost.gov.ph',
        phone: null,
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
