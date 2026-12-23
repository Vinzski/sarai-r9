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

// Partner logos are placeholders until the official files are supplied
// (see public/images/logos/README.md). Swap a file, keep its name.
export const partners = [
    {
        name: 'DOST Region IX',
        full: 'Department of Science and Technology, Zamboanga Peninsula',
        logo: '/images/logos/dost-region-ix.svg',
    },
    {
        name: 'DOST-PCAARRD',
        full: 'Philippine Council for Agriculture, Aquatic and Natural Resources Research and Development',
        logo: '/images/logos/dost-pcaarrd.svg',
    },
    {
        name: 'UPLB',
        full: 'University of the Philippines Los Baños',
        logo: '/images/logos/uplb.svg',
    },
];
