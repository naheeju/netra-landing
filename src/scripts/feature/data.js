import { L } from './i18n.js';

// Data contoh (bukan perangkat asli)
export const devices = [
	['192.168.1.46', '6E:B5:CC:00:00:46'],
	['192.168.1.4', '42:79:8C:00:00:04'],
	['192.168.1.3', 'B6:7C:C8:00:00:03'],
	['192.168.1.11', 'B6:7C:C8:00:00:03'],
];
// Lengkapi jadi 89 perangkat contoh (IP unik, MAC samaran 02:…)
export const TOTAL = 89,
	SCAN_MS = 784;
for (let n = 5; devices.length < TOTAL; n++) {
	if (n === 11 || n === 46) continue;
	const hex = (v) => (v % 256).toString(16).padStart(2, '0').toUpperCase();
	devices.push([`192.168.1.${n}`, `02:${hex(n * 37)}:${hex(n * 91)}:${hex(n * 53)}:00:${hex(n)}`]);
}

// Copy mirrors the app's scan_bandwidth_* strings
export const gauges = [
	[L('Akses Diblokir Penuh', 'Access fully blocked'), L('Perangkat ini gak bisa internetan sama sekali sampai limitnya diubah.', 'This device cannot go online at all until the limit is changed.'), '#e5534b'],
	[L('Dibatasi Banget (Kecepatan Rendah)', 'Heavily limited (low speed)'), L('Cuma cukup buat chat teks. Browsing dan streaming bakal lemot banget.', 'Enough for text chat only. Browsing and streaming will be very slow.'), '#f08c2e'],
	[L('Terbatas (Kecepatan Sedang)', 'Limited (medium speed)'), L('Cukup buat browsing ringan dan chat. Nonton video bakal buffering.', 'Fine for light browsing and chat. Video will buffer.'), '#e8c23a'],
	[L('Hampir Normal (Kecepatan Tinggi)', 'Almost normal (high speed)'), L('Browsing dan streaming lancar, cuma sedikit lebih pelan dari biasanya.', 'Browsing and streaming run smoothly, just slightly slower than usual.'), '#8bc34a'],
	[L('Bebas Tanpa Batas', 'Unlimited'), L('Perangkat ini bisa pakai bandwidth penuh tanpa dibatasi.', 'This device can use the full bandwidth with no limit.'), '#47a14b'],
];
export const gauge = (v) => {
	const arc = 'M12.4 59.7A40 40 0 1 1 87.6 59.7';
	return `<svg class="fx-gauge" viewBox="0 0 100 68" role="img" aria-label="${v}%"><path class="track" d="${arc}"/>${v ? `<path d="${arc}" pathLength="100" stroke-dasharray="${v} 100" style="stroke:${gauges[v / 25][2]}"/>` : ''}<text x="50" y="51">${v}%</text><line x1="50" y1="46" x2="83" y2="46" transform="rotate(${v * 2.2 - 200} 50 46)"/></svg>`;
};

// Hasil scan contoh, urutan kartu mengikuti app
export const ORDER = [3, 1, 0, 2, ...Array.from(devices.keys()).slice(4)];
// Samain sama screenshot Pemindai Port di app (data simulator)
// [port, chip, info, judul, level, penjelasan, udp]
const noLogin = L('Tanpa login', 'No login');
export const RESULTS = {
	1: [
		['5353', 'MDNS', '_adb-tls-connect._tcp', '', '', '', true],
		['44897', '', 'STLS · pairing=required', L('ADB terkonfirmasi', 'ADB confirmed'), 'crit', L('Port aktif membalas handshake CNXN protokol ADB — dikonfirmasi lewat probe langsung.', 'The port answered the ADB protocol CNXN handshake, confirmed by a direct probe.')],
	],
	3: [
		['5353', 'MDNS', '_klip._tcp', '', '', '', true],
		['23', 'TELNET', 'Telnet', 'Telnet', 'crit', L('Akses shell/login jarak jauh tanpa enkripsi — kredensial dan perintah terkirim sebagai teks biasa.', 'Unencrypted remote shell/login. Credentials and commands are sent as plain text.')],
		['53', 'DNS', 'DNS · sim-9.20'],
		['81', 'HUE', 'Hue Sim · BSB002 · 1967'],
		['80', 'TASMOTA', 'Stopkontak Sim · 14.1.0(tasmota) · auth=off', L('Tanpa password', 'No password'), 'crit', L('Perangkat Tasmota ini menjawab perintah tanpa password. Siapa pun di jaringan ini bisa mengendalikannya. Aktifkan password di pengaturan perangkat.', 'This Tasmota device answers commands without a password. Anyone on this network can control it. Turn on a password in the device settings.')],
		['82', 'WLED', 'Strip Sim · 0.15.0'],
		['110', 'POP3', 'POP3 — +OK Netra Sim POP3 ready'],
		['143', 'IMAP', ''],
		['8060', 'ROKU', 'Roku Sim · Roku Ultra · 14.0'],
		['8123', 'HOME-ASSISTANT', 'Home Assistant'],
		['8787', 'HTTPS', 'TLS 1.3 · CN=klip · HTTP/1.0 404 Not Found'],
		['9000', 'HTTP', 'HTTP — HTTP/1.0 200 OK · Portainer'],
		['9200', 'ELASTICSEARCH', 'sim-cluster · 9.1.0 · auth=none', noLogin, 'crit', L('Elasticsearch ini menjawab tanpa autentikasi. Siapa pun di jaringan ini bisa membaca atau menghapus datanya. Aktifkan fitur keamanannya.', 'This Elasticsearch answers without authentication. Anyone on this network can read or delete its data. Turn on its security features.')],
		['11211', 'MEMCACHED', '1.6.38 · auth=none', noLogin, 'crit', L('Memcached ini menerima perintah tanpa autentikasi. Siapa pun di jaringan ini bisa membaca atau mengubah isi cache. Batasi ke localhost atau pasang firewall.', 'This Memcached accepts commands without authentication. Anyone on this network can read or change the cache. Limit it to localhost or add a firewall.')],
		['27017', 'MONGODB', 'MongoDB · wire=21', 'MongoDB', 'crit', L('Sering default tanpa autentikasi — seluruh database bisa diakses dan diubah.', 'Often runs without authentication by default, so every database can be read and changed.')],
		['42317', '', '', L('Kemungkinan ADB', 'Possibly ADB'), 'info', L('Port berada di rentang ephemeral kernel (32768–60999) — cocok dengan wireless debugging adbd, tapi bukan port tetap sehingga bisa juga proses lain. Verifikasi manual disarankan.', 'Port is in the kernel ephemeral range (32768–60999). It matches adbd wireless debugging, but it is not a fixed port, so it may be another process. Verify manually.')],
		['55443', 'YEELIGHT', 'Lampu Meja · power=on'],
	],
};
export const risky = (i) => (RESULTS[i] || []).some((r) => r[4] === 'crit');