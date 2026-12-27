// @ts-check
import { defineConfig, envField } from 'astro/config';
import react from '@astrojs/react'

// https://astro.build/config
export default defineConfig({
    site: 'https://bizaarkq.github.io',
    base: '/conteo-navidad',
    integrations: [react()],
    // Televisions keep the browser they were sold with for years: write the page in a way it understands.
    vite: { build: { target: 'chrome68', cssTarget: 'chrome68' } },
});
