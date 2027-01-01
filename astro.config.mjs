import { defineConfig } from 'astro/config';
export default defineConfig({
	compressHTML: true,
	// biar dev/preview bisa dibuka dari HP lewat LAN
	server: { host: true },
});
