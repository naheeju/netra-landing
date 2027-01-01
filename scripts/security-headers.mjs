// Dijalankan setelah `astro build`: tulis dist/_headers.
// Script inline diizinkan lewat hash, jadi CSP gak perlu 'unsafe-inline' buat script.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const DIST = 'dist';
const hashes = new Set();

for (const file of readdirSync(DIST, { recursive: true })) {
    if (!file.endsWith('.html')) continue;
    const html = readFileSync(join(DIST, file), 'utf8');
    for (const [, attrs, body] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
        if (/\ssrc\s*=/i.test(attrs) || !body) continue;
        hashes.add(`'sha256-${createHash('sha256').update(body).digest('base64')}'`);
    }
}

const csp = [
    "default-src 'none'",
    `script-src 'self' ${[...hashes].sort().join(' ')}`.trim(),
    // atribut style="" dipakai komponen & demo HP
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self'",
    "base-uri 'none'",
    "form-action 'none'",
    "frame-ancestors 'none'",
    "object-src 'none'",
    'upgrade-insecure-requests',
].join('; ');

const headers = `/*
  Content-Security-Policy: ${csp}
  Strict-Transport-Security: max-age=31536000; includeSubDomains
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
  Cross-Origin-Opener-Policy: same-origin
  Cross-Origin-Resource-Policy: same-origin

/_astro/*
  Cache-Control: public, max-age=31536000, immutable
`;

// batas Cloudflare: 2000 karakter per baris
const long = headers.split('\n').find((l) => l.length > 2000);
if (long) throw new Error(`Baris _headers kepanjangan (${long.length}): ${long.slice(0, 60)}...`);

writeFileSync(join(DIST, '_headers'), headers);
console.log(`_headers ditulis (${hashes.size} hash script inline)`);