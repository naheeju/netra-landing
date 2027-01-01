import { defineConfig } from 'astro/config';
export default defineConfig({
    // biar dev/preview bisa dibuka dari HP lewat LAN
    server: { host: true },
});