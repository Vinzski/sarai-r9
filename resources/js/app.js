import '../css/app.css';
// Self-hosted fonts (bundled by Vite). Bricolage carries its optical-size axis.
import '@fontsource-variable/public-sans';
import '@fontsource-variable/bricolage-grotesque/opsz.css';

import { createBootstrap, BCollapse, BNavbar } from 'bootstrap-vue-next';
import { createInertiaApp, Link, Head } from '@inertiajs/vue3';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createApp, h } from 'vue';
import { ZiggyVue } from '../../vendor/tightenco/ziggy';
import SiteLayout from '@/Shared/Layouts/SiteLayout.vue';

const appName = import.meta.env.VITE_APP_NAME || 'SARAI Region IX';

createInertiaApp({
    // Keep in step with the <title> rule in resources/views/app.blade.php.
    title: (title) => (title ? `${title} — ${appName}` : appName),
    resolve: (name) => {
        const page = resolvePageComponent(`./Pages/${name}.vue`, import.meta.glob('./Pages/**/*.vue'));
        page.then((module) => { if (module.default.layout === undefined) module.default.layout = SiteLayout; });
        return page;
    },
    setup({ el, App, props, plugin }) {
        const app = createApp({ render: () => h(App, props) })
            .use(plugin).use(createBootstrap()).use(ZiggyVue)
            .component('Link', Link).component('Head', Head);

        // Only the BootstrapVueNext components the site uses are registered:
        // registering all of them (as RPMOne does) adds ~600 kB to a public
        // page's first load. Add one here when a page starts to use it.
        Object.entries({ BCollapse, BNavbar }).forEach(([name, component]) => app.component(name, component));

        return app.mount(el);
    },
    progress: { color: '#D9A62A' },
});
