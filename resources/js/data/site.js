// Site-wide content: the navbar's section links and the footer's partners.
// Hub data lives in ./hubs.js.

export const SARAI_URL = 'https://sarai.ph';

// Landing-page sections, in page order. `id` is the section's anchor.
export const sectionLinks = [
    { id: 'about', label: 'About SARAI' },
    { id: 'find-a-hub', label: 'Find a hub' },
    { id: 'tools', label: 'Tools' },
    { id: 'crops', label: 'Crops' },
    { id: 'how-hubs-help', label: 'How hubs help' },
];

// The official Project SARAI CeNTRO Zamboanga Peninsula logo, trimmed to its edges.
// width and height are the file's own pixels; CSS sets the size shown.
export const brandLogo = {
    src: '/images/logos/sarai.png',
    alt: 'Project SARAI CeNTRO Zamboanga Peninsula',
    width: 313,
    height: 240,
};

// The SARAI emblem on its own (the round "O" of the logo): the hub map's pins.
// width and height are the file's own pixels; the pin shows it at 22 px.
export const hubPinEmblem = {
    src: '/images/logos/sarai-emblem.png',
    width: 96,
    height: 96,
};

// The partners' official logos, trimmed to their edges. width and height are the
// file's own pixels. A `wordmark` logo spells out the partner's full name itself, so
// the footer shows it on its own, with `full` as its alt text; the others sit
// beside their name.
export const partners = [
    {
        name: 'DOST Region IX',
        full: 'Department of Science and Technology, Zamboanga Peninsula',
        logo: '/images/logos/dost-region-ix.png',
        width: 1138,
        height: 145,
        wordmark: true,
    },
    {
        name: 'DOST-PCAARRD',
        full: 'Philippine Council for Agriculture, Aquatic and Natural Resources Research and Development',
        logo: '/images/logos/dost-pcaarrd.png',
        width: 192,
        height: 192,
    },
    {
        name: 'UPLB',
        full: 'University of the Philippines Los Baños',
        logo: '/images/logos/uplb.png',
        width: 192,
        height: 192,
    },
];
