import { t as TEXT } from '../../i18n.js';
import { globe, plexus } from './art.js';
import { devices, gauge, gauges, ORDER, RESULTS, risky, SCAN_MS, TOTAL } from './data.js';
import { L } from './i18n.js';
import { D, I, ic, P } from './icons.js';
import { bindTerm, ensureSession, focusTerm, keepsView, openSession, termActs, termScreen } from './terminal.js';
import { drawWaves } from './wave.js';

const root = document.querySelector('#fitur');
const view = root.querySelector('.fx-view');
const s = {
	screen: 'home',
	root: 'KernelSU',
	sheet: false,
	scanned: true,
	scanning: false,
	count: 0,
	net: true,
	jump: false,
	open: -1,
	limit: [100, 100, 100, 100],
	all: 100,
	names: [],
	dlg: null,
	ports: [0, 0, 0, 0],
	prog: [0, 0, 0, 0],
	q: null,
	filter: 'all',
	pfilter: 'all',
	menu: false,
	arp: true,
	lock: true,
	master: true,
	scheds: [],
	draft: null,
	mitm: false,
	rules: [],
	bump: false,
	lang: 0,
	mode: 0,
	dynamic: true,
	seed: '#0F5FAB',
	palette: 'Tonal Spot',
	amoled: true,
	pageAnim: 0,
	barAnim: 1,
	scale: 3,
	mdev: 0,
	cleared: [],
	termDev: -1,
	speed: Array(60).fill(30),
	plan: 0,
	period: null,
	bought: 0,
	until: '',
};
const unknown = L('Tidak diketahui', 'Unknown');
s.limit = devices.map(() => 100);
s.ports = devices.map(() => 0);
s.names[3] = 'Laptop MSI';
s.prog = devices.map(() => 0);

// Alur premium: semua simulasi, gak ada transaksi beneran
const C = TEXT[L('id', 'en')];
s.period = C.periods.length - 2;
const PERIODS = C.periods.length === 3 ? [[L('Mingguan', 'Weekly'), 7], [L('Bulanan', 'Monthly'), 30], [L('Tahunan', 'Yearly'), 365]] : [[L('Bulanan', 'Monthly'), 30], [L('Tahunan', 'Yearly'), 365]];
const price = (p) => C.plans[p][2][s.period];
const feats = (ent) => [
	[1, L('Pelindung ARP, Lock WiFi, dan Pengawasan Trafik', 'ARP shield, WiFi lock, and Traffic monitoring')],
	[1, L('Blokir dan jadwalkan semua perangkat sekaligus', 'Block and schedule all devices at once')],
	[1, L('Tanpa batas jumlah perangkat', 'Unlimited devices')],
	[ent, ent ? L('Scan port per perangkat dan massal', 'Port scan per device and in bulk') : L('Scan port tidak termasuk paket ini', 'Port scan is not in this plan')],
	[ent, ent ? L('Akses Jarak Jauh', 'Remote access') : L('Akses Jarak Jauh tidak termasuk dalam paket ini', 'Remote access is not in this plan')],
];
const planCard = (p) =>
	`<button class="fx-plan" data-act="plan" data-v="${p}" aria-pressed="${s.plan === p}"><span class="fx-planhead">◆ <b>${C.plans[p][1]}</b><i></i></span>` +
	`<span class="fx-planbody"><span class="fx-price"><b>${price(p)}</b> / ${PERIODS[s.period][1]} ${L('hari', 'days')}</span>${feats(p === 1).map(([on, t]) => `<span class="fx-feat${on ? '' : ' off'}"><i>${on ? '✓' : '✕'}</i>${t}</span>`).join('')}</span></button>`;
const compare = () => {
	const ent = s.plan === 1,
		yes = '✓',
		no = '—',
		inf = L('Tanpa batas', 'Unlimited');
	const rows = [
		[L('Scan jaringan LAN', 'LAN network scan'), yes, yes],
		[L('Blokir / batasi bandwidth per perangkat', 'Block / limit bandwidth per device'), L('Maks. 2', 'Max. 2'), inf],
		[L('Jadwal per perangkat', 'Schedule per device'), L('Maks. 1', 'Max. 1'), inf],
		[L('Scan port per perangkat', 'Port scan per device'), no, ent ? inf : no],
		[L('Blokir semua perangkat', 'Block all devices'), no, yes],
		[L('Jadwal semua perangkat', 'Schedule all devices'), no, yes],
		[L('Pelindung ARP', 'ARP shield'), no, yes],
		['Lock WiFi', no, yes],
		[L('Scan port massal', 'Bulk port scan'), no, ent ? yes : no],
		[L('Akses Jarak Jauh', 'Remote access'), no, ent ? yes : no],
		[L('Pengawasan Trafik', 'Traffic monitoring'), no, yes],
	];
	return `<h4 class="fx-cmphead">${L('Bandingkan paket', 'Compare plans')}</h4><table class="fx-cmp"><tr><th>${L('Fitur', 'Feature')}</th><th>${L('Gratis', 'Free')}</th><th>${C.plans[s.plan][1]}</th></tr>${rows.map(([a, b, c]) => `<tr><td>${a}</td><td>${b}</td><td>${c}</td></tr>`).join('')}</table>`;
};

const bar = (title, back, action = '') => `<header>${back ? `<button data-go="${back}" aria-label="${L('Kembali', 'Back')}">←</button>` : ''}<h3>${title}</h3>${action}</header>`;
const sw = (on, act, label) => `<button class="fx-sw" role="switch" aria-checked="${on}" aria-label="${label}" data-act="${act}"></button>`;
const points = (k) => s.speed.map((v, i) => `${(i * 230) / 59},${70 - (k === 'up' ? v * 0.3 : v)}`).join(' ');

const esc = (t) => t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const nameOf = (i) => esc(s.names[i] || unknown);
const limiter = (v, act, steps = [0, 25, 50, 75, 100]) => `<div class="fx-seg">${steps.map((p) => `<button type="button" data-act="${act}" data-v="${p}" aria-pressed="${p === v}">${p}%</button>`).join('')}</div>${gauge(v)}<div class="fx-info-box">${ic(D.speed)}<span><b>${gauges[v / 25][0]}</b>${gauges[v / 25][1]}</span></div>`;
// Chip status limit: 100% gak ada chip
const limitChip = (v) => (v < 100 ? `<span class="fx-chip-limit p${v}">${v ? `LIMIT ${v}%` : L('DIBLOKIR', 'BLOCKED')}</span>` : '');
const device = ([ip, mac], i) => {
	const v = s.limit[i],
		open = s.open === i;
	return (
		`<div class="fx-dev${open ? ' open' : ''}" data-s="${ip} ${nameOf(i).toLowerCase()}"><div class="fx-devhead" role="button" tabindex="0" data-act="open" data-v="${i}" aria-expanded="${open}">${globe}` +
		`<div class="fx-devtop"><i>${ic(D.devices)}</i><b>${nameOf(i)}</b><button data-act="addSched" data-v="${i}" aria-label="${L('Jadwal', 'Schedule')}">${I.Schedule}</button><button data-act="rename" data-v="${i}" aria-label="${L('Ganti Nama Perangkat', 'Rename device')}">${ic(D.edit)}</button></div>` +
		`<dl><dt>IP v4:</dt><dd>${ip}</dd><dt>MAC:</dt><dd>${mac}</dd></dl><dl><dt>${L('Penyerang', 'Attacker')}:</dt><dd>-</dd><dt>${L('Pelindung', 'Protector')}:</dt><dd>-</dd></dl>${limitChip(v)}<strong>${L('AKTIF', 'ACTIVE')}</strong></div>` +
		(open ? `<div class="fx-limit"><p>${L('Atur Batas Kecepatan', 'Set speed limit')}</p>${limiter(v, 'limit')}</div>` : '') +
		'</div>'
	);
};

// Topbar bersama (Pemindai & Pemindai Port)
const iconBtn = (icon, act, label, dot) => `<button data-act="${act}" aria-label="${label}">${ic(D[icon])}${dot ? '<u></u>' : ''}</button>`;
const searchBar = () => `<div class="fx-top fx-searchbar"><input class="fx-q" autocomplete="off" value="${esc(s.q)}" placeholder="${L('Cari IP atau nama perangkat...', 'Search IP or device name...')}" aria-label="${L('Cari', 'Search')}">${iconBtn('close', 'qclose', L('Tutup', 'Close'))}</div>`;
const menu = (key, items) => (s.menu === true ? `<div class="fx-menu">${items.map(([v, t]) => `<button role="menuitemradio" data-act="${key}" data-v="${v}" aria-checked="${s[key] === v}">${t}<i></i></button>`).join('')}</div>` : '');
const empty = (title) => `<div class="fx-none"><i>${ic(D.filter)}</i><b>${title}</b><small>${L('Coba ganti filter atau pindai ulang jaringannya.', 'Try another filter or rescan the network.')}</small></div>`;

const portRow = ([port, chip, info, title = '', level = '', desc = '', udp]) =>
	`<li><p><b>${port}</b>${title}${udp ? '<span class="fx-udp">UDP</span>' : ''}${level ? `<span class="${level === 'crit' ? 'fx-high' : 'fx-info'}">${level === 'crit' ? L('KRITIKAL', 'CRITICAL') : L('INFORMASI', 'INFO')}</span>` : ''}${chip ? `<span class="fx-proto">${ic(D.check)}${chip}</span>` : ''}</p>${desc ? `<div>${desc}</div>` : ''}${info ? `<small>${info}</small>` : ''}</li>`;
// Port TCP yang bisa dipilih dari ikon terminal; port ADB masuk lewat TLS
const tcp = (i) => (RESULTS[i] || []).filter((r) => !r[6]);
const isAdb = (p) => p === '42317' || p === '44897';
const portCard = (i) => {
	const [ip, mac] = devices[i],
		st = s.ports[i],
		found = RESULTS[i] || [];
	const status =
		st === 0 ? `<span class="fx-badge">${L('BELUM DISCAN', 'NOT SCANNED')}</span>`
			: st === 1 ? `<span class="fx-badge">${L('LAGI MINDAI...', 'SCANNING...')}</span><svg class="fx-wave" data-v="${s.prog[i] / 65535}" role="progressbar" aria-valuemin="0" aria-valuemax="65535" aria-valuenow="${s.prog[i]}"><path class="track"/><path/><circle cy="7" r="2"/></svg><small>${s.prog[i]} / 65535 ${L('port udah dicek', 'ports checked')}</small>`
				: `<span class="fx-badge ${risky(i) ? 'risk' : found.length ? '' : 'none'}">${risky(i) ? L('KETEMU PORT KRITIKAL', 'CRITICAL PORT FOUND')
					: found.length ? L('ADA PORT TERBUKA', 'OPEN PORTS FOUND')
						: L('GAK ADA PORT TERBUKA', 'NO OPEN PORTS')
				}</span><small>${L('Sweep kelar', 'Sweep done')}</small>${found.length ? `<ul>${found.map(portRow).join('')}</ul>` : ''}`;
	return (
		`<div class="fx-dev" data-i="${i}" data-s="${ip} ${nameOf(i).toLowerCase()}"><div class="fx-devhead fx-porthead">${globe}` +
		`<div class="fx-devtop"><i>${ic(D.devices)}</i><b>${nameOf(i)}</b>${st === 1 ? '' : iconBtn('search', 'sweep" data-v="' + i, L('Scan perangkat ini', 'Scan this device'))}</div>` +
		`<dl><dt>IP v4:</dt><dd>${ip}</dd><dt>MAC:</dt><dd>${mac}</dd></dl>` +
		(st === 2 && tcp(i).length ? `<button class="fx-term" data-act="termMenu" data-v="${i}" aria-label="Netra Shell">${ic(D.term)}</button>` : '') +
		(st === 2 && s.termDev === i ? `<div class="fx-menu fx-termmenu">${tcp(i).map(([p]) => `<button data-act="connect" data-v="${i}:${p}">${p} · ${isAdb(p) ? 'TLS' : 'Local Shell'}</button>`).join('')}</div>` : '') +
		`${status}</div></div>`
	);
};
// Progress port scan: satu timer buat semua kartu
let sweeper = 0;
const sweep = (list) => {
	list.forEach((i) => ((s.ports[i] = 1), (s.prog[i] = 0)));
	s.q = null;
	const idle = !sweeper;
	sweeper ||= setInterval(() => {
		s.ports.forEach((st, i) => {
			if (st !== 1) return;
			s.prog[i] = Math.min(65535, s.prog[i] + 2131 - (i % 4));
			if (s.prog[i] === 65535) s.ports[i] = 2;
		});
		if (!s.ports.includes(1)) {
			clearInterval(sweeper);
			sweeper = 0;
		}
		if (s.screen !== 'port') return;
		const running = view.querySelectorAll('.fx-wave');
		if (running.length !== s.ports.filter((st) => st === 1).length) return render();
		running.forEach((svg) => {
			const i = +svg.closest('[data-i]').dataset.i;
			svg.dataset.v = s.prog[i] / 65535;
			svg.setAttribute('aria-valuenow', s.prog[i]);
			svg.nextElementSibling.textContent = `${s.prog[i]} / 65535 ${L('port udah dicek', 'ports checked')}`;
		});
	}, 120);
	if (idle) requestAnimationFrame(animateWaves);
};

// Decorative orbit around an active threat or a blocked device
const orbit = (tone) => `<svg class="fx-orbit ${tone}" viewBox="-50 -50 100 100" aria-hidden="true"><circle class="ring" r="46"/><circle class="dots" r="46"/><circle class="dots inner" r="28"/><circle class="halo" r="10"/><circle class="core" r="3.5"/></svg>`;
const started = new Date().toLocaleString(L('id-ID', 'en-GB'), { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' });

// Sample data only, not a real device
const activityCard = () =>
	`<div class="fx-threat">${orbit('red')}<div class="fx-threat-head"><i>${I.Warning}</i><span><b>${L('Aktivitas Serangan', 'Attack activity')}</b><code>Real-time · ${L('2 menit terakhir', 'last 2 minutes')}</code></span><em class="bad">${L('1 PENYERANG', '1 ATTACKER')}</em></div>` +
	`<svg class="fx-atk" viewBox="0 0 230 90" preserveAspectRatio="none" role="img" aria-label="${L('Grafik serangan', 'Attack chart')}"><path class="grid" d="M0 4H230M0 32H230M0 60H230M0 88H230"/><path class="area" d="M194 86L198 60H230V86Z"/><path class="line" d="M2 86H194L198 60H230"/><text x="224" y="15">3</text></svg></div>`;
const blockedCard = () =>
	`<div class="fx-blocked">${orbit('blue')}<div class="fx-threat-head"><i>${ic(D.devices)}</i><b>${unknown}</b></div><dl><dt>IP:</dt><dd>192.168.1.48</dd><dt>MAC:</dt><dd>02:55:EA:00:00:48</dd></dl><em class="bad">${L('DIBLOKIR', 'BLOCKED')}</em></div>`;
const historyCard = () =>
	`<div class="fx-history">${s.arp ? orbit('red') : ''}<div class="fx-threat-head"><i>${I.Warning}</i><b>NDP Detected (${L('Metode', 'Method')}…</b><em class="${s.arp ? 'bad' : 'off'}">${s.arp ? L('AKTIF', 'ACTIVE') : L('Berhenti', 'Stopped')}</em></div><code>MAC: 02:60:88:00:00:59</code><small>${L('Mulai', 'Started')}: ${started}</small></div>`;

// Jadwal Bandwidth. Jam simulasi ngikutin status bar (00:00)
const ADD = 'M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z';
const TRASH = 'M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z';
const NOW = 0;
const toMin = (t) => +t.slice(0, 2) * 60 + +t.slice(3);
const pad = (n) => String(n).padStart(2, '0');
const span = (a, b) => (toMin(b) - toMin(a) + 1440) % 1440;
const duration = (a, b) => {
	const m = span(a, b),
		h = Math.floor(m / 60);
	return [h && `${h} ${L('jam', 'h')}`, m % 60 && `${m % 60} ${L('mnt', 'min')}`].filter(Boolean).join(' ') || `0 ${L('jam', 'h')}`;
};
const active = ({ from, to }) => (NOW - toMin(from) + 1440) % 1440 < span(from, to);
const newDraft = (dev = -1, back = 'sched') => ({ dev, back, from: '22:00', to: '06:00', limit: 50 });
const canSave = () => s.draft.dev >= 0 && span(s.draft.from, s.draft.to) > 0;
const devName = (i) => (s.names[i] ? nameOf(i) : devices[i][0]);
const schedRow = (x, i) =>
	`<div class="fx-srow"><i>${ic(D.devices)}</i><span><p><b>${devName(x.dev)}</b>${s.master && active(x) ? `<em>${L('Lagi aktif', 'Active now')}</em>` : ''}</p>` +
	`<code>${x.from} – ${x.to} · ${duration(x.from, x.to)} · ${x.limit ? x.limit + '%' : L('Blokir', 'Block')}</code></span>` +
	`<button data-act="delSched" data-v="${i}" aria-label="${L('Hapus jadwal', 'Delete schedule')}">${ic(TRASH)}</button></div>`;
const timeBox = (key, label) => `<button class="fx-time" data-act="pickTime" data-v="${key}"><span><small>${label}</small><b>${s.draft[key]}</b></span>${I.Schedule}</button>`;
// Dial 24 jam ala Material: 0–11 di lingkar luar, 12–23 di dalam
const dial = () => {
	const { mode, h, m } = s.dlg;
	const hours = mode === 'h';
	const at = (n) => {
		const a = ((hours ? n % 12 : n / 5) * Math.PI) / 6;
		const r = hours && n >= 12 ? 27 : 41;
		return [50 + r * Math.sin(a), 50 - r * Math.cos(a)];
	};
	const sel = hours ? h : m;
	const [x, y] = at(sel);
	const nums = Array.from({ length: hours ? 24 : 12 }, (_, i) => (hours ? i : i * 5));
	return (
		`<div class="fx-dial"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 50L${x} ${y}"/><circle cx="50" cy="50" r="1.6"/><circle cx="${x}" cy="${y}" r="7.5"/></svg>` +
		nums
			.map((n) => {
				const [left, top] = at(n);
				return `<button type="button" data-act="dial" data-v="${n}" aria-pressed="${n === sel}" style="left:${left}%;top:${top}%">${hours ? n : pad(n)}</button>`;
			})
			.join('') +
		'</div>'
	);
};

// MITM: semua data simulasi
const ACTIONS = { block: 'BLOCK', log: L('LOG SAJA', 'LOG ONLY'), redirect: 'REDIRECT' };
const newRule = () => ({ type: 'filter', domain: '', action: 'block', target: 'url', url: '', note: '' });
const isDomain = (v) => /^(\*\.)?([a-z0-9-]+\.)+[a-z]{2,}$/i.test(v.trim());
const isTarget = (v) => isDomain(v) || /^https?:\/\/[^\s/]+\.[^\s]+$/i.test(v.trim());
const ruleOk = () => {
	const d = s.dlg;
	return isDomain(d.domain) && (d.action !== 'redirect' || d.target === 'portal' || isTarget(d.url));
};
const ruleRow = (r, i) =>
	`<div class="fx-rule"><span><code>${esc(r.domain)}</code>${r.action === 'redirect' ? `<u>→ ${r.target === 'portal' ? 'Netra Portal' : esc(r.url)}</u>` : ''}${r.note ? `<small>${esc(r.note)}</small>` : ''}</span>` +
	`<em class="${r.action}">${ACTIONS[r.action]}</em><button data-act="delRule" data-v="${i}" aria-label="${L('Hapus filter', 'Delete filter')}">${ic(TRASH)}</button></div>`;
const traffic = () => (s.rules.length ? s.rules.map((r) => `00:00 ${ACTIONS[r.action]} ${esc(r.domain.replace('*', 'www'))}`) : ['00:00 LOG example.com']);
const mdevCard = (i) => {
	const [ip, mac] = devices[i];
	const open = s.mdev === i;
	const lines = s.mitm && !s.cleared.includes(i) ? traffic() : [];
	return (
		`<div class="fx-mdev"><button class="fx-mhead" data-act="mdev" data-v="${i}" aria-expanded="${open}"><i>${I.Public}</i><b>${nameOf(i)}</b></button>` +
		`<div class="fx-mmeta"><dl><dt>IP:</dt><dd>${ip}</dd><dt>MAC:</dt><dd>${mac}</dd></dl><em class="${lines.length ? '' : 'off'}">${lines.length ? L('AKTIF', 'ACTIVE') : L('SEPI', 'QUIET')}</em></div>` +
		(open ? `<div class="fx-console"><div>${ic(D.term)}<button data-act="clearLog" data-v="${i}" ${lines.length ? '' : 'disabled'}>${ic(TRASH)}${L('Bersihin', 'Clear')}</button></div><pre>${lines.length ? lines.join('\n') : L('Belum ada trafik yang tercatat buat device ini.', 'No traffic recorded for this device yet.')}</pre></div>` : '') +
		'</div>'
	);
};
// QR hiasan (sengaja gak bisa di-scan)
const fakeQr = () => {
	const finder = (x, y) => `M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5zM${x + 2} ${y + 2}h3v3h-3z`;
	let d = finder(0, 0) + finder(22, 0) + finder(0, 22);
	for (let y = 0; y < 29; y++)
		for (let x = 0; x < 29; x++) {
			const corner = (x < 8 || x > 20) && y < 8 || x < 8 && y > 20;
			if (!corner && (x * 7 + y * 13 + x * y * 5) % 11 < 5) d += `M${x} ${y}h1v1h-1z`;
		}
	return `<svg class="fx-qr" viewBox="-3 -3 35 35" role="img" aria-label="${L('Contoh kode QR', 'Sample QR code')}"><path fill-rule="evenodd" d="${d}"/></svg>`;
};

// Pengaturan. Akun & masa aktif di sini cuma contoh
const SI = {
	globe: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm6.9 6h-3a15 15 0 0 0-1.3-3.4A8 8 0 0 1 18.900 8zM12 4c.8 1.2 1.500 2.500 1.900 4h-3.800c.4-1.500 1.100-2.800 1.900-4zM4.300 14a8 8 0 0 1 0-4h3.300a16 16 0 0 0 0 4zm.8 2h3a15 15 0 0 0 1.300 3.400A8 8 0 0 1 5.100 16zm3-8h-3a8 8 0 0 1 4.300-3.400A15 15 0 0 0 8.100 8zM12 20c-.8-1.200-1.500-2.500-1.900-4h3.800c-.4 1.500-1.100 2.800-1.900 4zm2.300-6H9.700a15 15 0 0 1 0-4h4.700a15 15 0 0 1-.1 4zm.3 5.400c.6-1.100 1-2.200 1.300-3.400h3a8 8 0 0 1-4.300 3.400zm1.800-5.400a16 16 0 0 0 0-4h3.300a8 8 0 0 1 0 4z',
	palette: 'M12 3a9 9 0 0 0 0 18c.8 0 1.500-.7 1.500-1.500 0-.4-.1-.7-.4-1-.2-.3-.4-.6-.4-1 0-.8.7-1.500 1.500-1.500H16a5 5 0 0 0 5-5c0-4.400-4-8-9-8zM6.500 12a1.500 1.500 0 1 1 0-3 1.500 1.500 0 0 1 0 3zm3-4a1.500 1.500 0 1 1 0-3 1.500 1.500 0 0 1 0 3zm5 0a1.500 1.500 0 1 1 0-3 1.500 1.500 0 0 1 0 3zm3 4a1.500 1.500 0 1 1 0-3 1.500 1.500 0 0 1 0 3z',
	logout: 'M17 7l-1.400 1.400L18.200 11H8v2h10.200l-2.600 2.600L17 17l5-5zM4 5h8V3H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8v-2H4z',
	spark: 'M19 9l1.200-2.800L23 5l-2.800-1.200L19 1l-1.200 2.800L15 5l2.800 1.200zm-7.500.5L9 4 6.500 9.500 1 12l5.500 2.500L9 20l2.500-5.500L17 12zM19 15l-1.200 2.800L15 19l2.800 1.200L19 23l1.200-2.800L23 19l-2.800-1.200z',
	dropper: 'M20.700 5.600l-2.300-2.300a1 1 0 0 0-1.400 0l-3.100 3.100-1.900-1.900-1.400 1.400 1.400 1.400L3 16.200V21h4.800l8.900-8.900 1.400 1.400 1.400-1.400-1.900-1.900 3.100-3.100a1 1 0 0 0 0-1.500zM6.900 19L5 17.100l8.100-8.100L15 10.900z',
	contrast: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 2.100a8 8 0 0 1 0 15.800z',
	cards: 'M2.500 19.800l1.300.6v-9zm19.700-3.700L17.200 4c-.3-.8-1-1.200-1.800-1.200l-.8.1-7.300 3.100A2 2 0 0 0 6.200 8.600l5 12.100c.3.8 1 1.200 1.800 1.200l.8-.2 7.400-3a2 2 0 0 0 1-2.600zM7.900 8.700a1 1 0 1 1 0-2 1 1 0 0 1 0 2zM5.900 19.700c0 1.100.9 2 2 2h1.400l-3.400-8.300z',
	lang: 'M12.900 15.100l-2.500-2.500A17 17 0 0 0 14 6h3V4h-7V2H8v2H1v2h11.200a15 15 0 0 1-3.200 5.300A15 15 0 0 1 6.700 8h-2a17 17 0 0 0 3 4.600l-5.100 5L4 19l5-5 3.100 3.100zM18.500 10h-2L12 22h2l1.100-3h4.700l1.200 3h2zm-2.600 7l1.600-4.300 1.600 4.300z',
};
const PAL = ['Tonal Spot', 'Neutral', 'Vibrant', 'Expressive', 'Rainbow', 'Fruit Salad', 'Monochrome', 'Fidelity', 'Content'];
const SWATCHES = ['#0F5FAB', '#3F51B5', '#674FA3', '#D81B60', '#D32F2F', '#F57C00', '#FFA000', '#388E3C', '#00796B', '#0097A7', '#795548', '#546E7A'];
const sysDefault = () => L('Bawaan sistem', 'System default');
// [judul, keterangan]
const LANGS = () => [[sysDefault(), L('Ikuti bahasa yang disetel di ponsel', 'Follow the phone language')], ['Bahasa Melayu', 'Malay'], ['Deutsch', 'German'], ['English', 'English'], ['Español', 'Spanish'], ['Indonesia', 'Indonesian'], ['Português (Brasil)', 'Portuguese (Brazil)'], ['Tiếng Việt', 'Vietnamese'], ['Türkçe', 'Turkish'], ['Русский', 'Russian'], ['हिन्दी', 'Hindi'], ['বাংলা', 'Bengali']];
const MODES = () => [[sysDefault(), L('Ikuti tema yang disetel di ponsel', 'Follow the phone theme')], [L('Terang', 'Light'), L('Selalu pakai tampilan terang', 'Always light')], [L('Gelap', 'Dark'), L('Selalu pakai tampilan gelap', 'Always dark')]];
const PAGE_ANIMS = () => [['Default'], [L('Sumbu silang', 'Shared axis')], [L('Mirip iOS', 'iOS-like')], [L('Tanpa animasi', 'No animation')]];
const BAR_ANIMS = () => [['Spin'], ['Stretch'], ['Bump'], ['Jelly'], ['Wave'], ['Bounce']];
const SHEETS = {
	lang: () => ({ icon: SI.lang, title: L('Bahasa', 'Language'), items: LANGS() }),
	mode: () => ({ icon: SI.palette, title: L('Mode tema', 'Theme mode'), items: MODES() }),
	pageAnim: () => ({ icon: SI.palette, title: L('Animasi halaman', 'Page animation'), items: PAGE_ANIMS() }),
	barAnim: () => ({ icon: SI.cards, title: L('Animasi bottom bar', 'Bottom bar animation'), items: BAR_ANIMS() }),
};
const optSheet = () => {
	const key = s.dlg.type,
		{ icon, title, items } = SHEETS[key]();
	return (
		`<i class="fx-grip"></i><h4>${ic(icon)}${title}</h4><div class="fx-opts">` +
		items.map(([t, d], i) => `<button type="button" role="menuitemradio" aria-checked="${s[key] === i}" data-act="pickOpt" data-v="${i}"><span><b>${t}</b>${d ? `<small>${d}</small>` : ''}</span><i>✓</i></button>`).join('') +
		'</div>'
	);
};
const row = (icon, title, sub = '', end = '', act = '', tone = '') => {
	const tag = act ? 'button' : 'div';
	return `<${tag} class="fx-set ${tone}" ${act ? `data-act="${act}"` : ''}><i>${ic(icon)}</i><span><b>${title}</b>${sub ? `<small>${sub}</small>` : ''}</span>${end}</${tag}>`;
};
const val = (t) => `<u>${t}</u>`;
const group = (...rows) => `<div class="fx-group">${rows.join('')}</div>`;
const gem = '<svg class="fx-gem" viewBox="0 0 48 34" aria-hidden="true"><path fill="#5b85a6" d="M1 13L13 2h22l12 11-23 20z"/><path fill="#8fb3cc" d="M13 2l-3 12-9-1zM35 2l3 12-14-3z"/><path fill="#b4cfe0" d="M13 2h22L24 11zM10 14l14-3 14 3-14 6z"/><path fill="#3f6885" d="M10 14l14 19L1 13zM38 14L24 33l23-20z"/></svg>';

const scalePct = () => 85 + s.scale * 5;

const screens = {
	home: () => {
		const kb = (v) => `${Math.round(v * 12)} KB/s`;
		const chart = (k) => `<path class="area ${k}" d="M0,70 L${points(k)} L230,70Z"/><polyline class="${k}" points="${points(k)}"/>`;
		const arcs = [16, 32].map((r) => `<ellipse rx="${r}" ry="48"/><ellipse rx="48" ry="${r}"/>`).join('');
		const globe = `<svg class="globe" viewBox="-50 -50 100 100"><g><circle r="48"/>${arcs}<path d="M-48 0H48M0-48V48"/></g><g class="dots"><circle r="48"/>${arcs}<path d="M-48 0H48M0-48V48"/></g></svg>`;
		const gauge = '<svg class="ic" viewBox="0 0 24 24"><path d="m20.38 8.57-1.23 1.85a8 8 0 0 1-.22 7.58H5.07A8 8 0 0 1 15.58 6.85l1.85-1.23A10 10 0 0 0 3.35 19a2 2 0 0 0 1.72 1h13.85a2 2 0 0 0 1.74-1 10 10 0 0 0-.27-10.44zm-9.79 6.84a2 2 0 0 0 2.83 0l5.66-8.49-8.49 5.66a2 2 0 0 0 0 2.83z"/></svg>';
		return (
			bar('Netra', '', `<button class="fx-info" data-act="sheet" aria-label="${L('Cara kasih akses root', 'How to grant root')}">${I.Info}</button>`) +
			`<div class="fx-hero">${globe}<em>${s.root}</em><b>${L('Udah Jalan', 'Running')}</b><code>${L('Metode', 'Method')}: ${s.root}</code></div><div class="fx-group">` +
			[
				['Magisk', 'Standard Root Management'],
				['APatch', 'Kernel-based Patching'],
				['KernelSU', 'LKM Security Unit'],
			]
				.map(([n, d]) => `<button class="fx-row fx-root" data-act="root" data-v="${n}"><i class="${s.root === n ? 'on' : ''}"><img src="${P[n.toLowerCase()]}" alt=""></i><span><b>${n}</b><code>${d}</code></span><em class="${s.root === n ? '' : 'off'}">${s.root === n ? L('✓ Lolos', '✓ Passed') : L('Kelar', 'Done')}</em></button>`)
				.join('') +
			`</div><div class="fx-box fx-speed"><div class="fx-speedhead"><i>${gauge}</i><span><b>${L('Kecepatan Jaringan', 'Network speed')}</b><code>Real-time · ${L('60 detik terakhir', 'last 60 seconds')}</code></span></div><div class="stats">${[
				['down', L('Unduh', 'Download'), 1],
				['up', L('Unggah', 'Upload'), 0.3],
			]
				.map(([k, n, m]) => `<div><small><u class="${k}"></u>${n}</small><strong data-k="${m}">${kb(s.speed.at(-1) * m)}</strong></div>`)
				.join('')}</div><svg class="chart" viewBox="0 0 230 70" preserveAspectRatio="none"><path class="grid" d="M0 17H230M0 35H230M0 52H230"/>${chart('down')}${chart('up')}</svg><code class="fx-max">1.00 Mbps</code></div>` +
			`<div class="fx-note">${I.Warning}<span><b>${L('Janji Keamanan Kami', 'Our security promise')}</b>${L('Netra patuh banget sama aturan privasi di tempatmu. Akses root cuma dipakai buat nyaring paket, gak pernah buat ngintip data pribadi atau file yang kamu simpan.', 'Netra follows your local privacy rules. Root access is only used to filter packets, never to peek at your personal data or files.')}</span></div>`
		);
	},
	scan: () => {
		const shown = ORDER.filter((i) => (s.filter === 'absent' ? false : s.filter === 'limited' ? s.limit[i] < 100 : true));
		const top =
			s.q !== null ?
				searchBar()
				: `<div class="fx-top">${iconBtn('speed', 'all', L('Atur Semua Perangkat', 'Control all devices'))}<b>${L('Pemindai', 'Scanner')}</b><button data-go="port" aria-label="${L('Pemindai Port', 'Port scanner')}">${ic(D.usb)}</button>${iconBtn('filter', 'menu', 'Filter', s.filter !== 'all')}${iconBtn('search', 'qopen', L('Cari', 'Search'))}` +
				menu('filter', [
					['all', L('Semua', 'All')],
					['active', L('Aktif', 'Active')],
					['absent', L('Absen', 'Absent')],
					['limited', L('Dibatasi', 'Limited')],
				]) +
				`</div><h3 class="fx-title">${L('Pemindai', 'Scanner')}</h3>`;
		return (
			top +
			`<div class="fx-net">${plexus}<button class="fx-nethead" data-act="net" aria-expanded="${s.net}"><span><b>Naheeju</b>${L('Jaringan Utama', 'Main network')}</span><i>${ic(D.router)}</i></button>` +
			(s.net ? `<div class="fx-netcols"><div><b>GATEWAY</b>IP v4: 192.168.1.1<br>MAC: C8:4C:78:00:00:01</div><div><b>${L('PERANGKAT INI', 'THIS DEVICE')}</b>IP v4: 192.168.1.2<br>IP v6: 2001:db8:801:f…<br>MAC: CE:F5:23:00:00:02</div></div>` + (s.scanned ? `<div class="fx-found">${ic(D.devices)}<span><b><span class="fx-count">${s.scanning ? 0 : shown.length}</span> ${L('Perangkat Ketemu', 'devices found')}</b><span class="fx-last">${L(`Terakhir dipindai <span class="fx-ms">${SCAN_MS}</span>ms`, `Last scan took <span class="fx-ms">${SCAN_MS}</span>ms`)}</span></span></div>` : '') : '') +
			'</div>' +
			(!s.scanned || s.scanning ? ''
				: shown.length ? `<div class="fx-list">${shown.map((i) => device(devices[i], i)).join('')}</div>`
					: empty(s.filter === 'absent' ? L('Semua perangkat lagi online', 'Every device is online') : L('Belum ada perangkat yang dibatasi', 'No limited devices yet'))) +
			`<button class="fx-fab${s.scanning ? ' busy' : ''}" data-act="scan" aria-label="${L('Pindai', 'Scan')}">${s.scanning ? '<i></i>' : ic(D.play)}</button>`
		);
	},
	port: () => {
		const busy = s.ports.includes(1);
		const shown = ORDER.filter((i) => (s.pfilter === 'open' ? RESULTS[i] && s.ports[i] === 2 : s.pfilter === 'risk' ? risky(i) && s.ports[i] === 2 : true));
		const top =
			s.q !== null ?
				searchBar()
				: `<div class="fx-top"><button data-go="scan" aria-label="${L('Kembali', 'Back')}">${ic(D.back)}</button><b>${L('Pemindai Port', 'Port scanner')}</b>${iconBtn('filter', 'menu', 'Filter', s.pfilter !== 'all')}${busy ? '' : iconBtn('search', 'qopen', L('Cari', 'Search'))}` +
				menu('pfilter', [
					['all', L('Semua', 'All')],
					['open', L('Ada port terbuka', 'Has open ports')],
					['risk', L('Berisiko tinggi', 'High risk')],
				]) +
				`</div><h3 class="fx-title">${L('Pemindai Port', 'Port scanner')}</h3>`;
		return (
			top +
			(shown.length ? `<div class="fx-list">${shown.map(portCard).join('')}</div>` : empty(L('Belum ada perangkat yang cocok', 'No matching devices'))) +
			`<button class="fx-fab${busy ? ' busy' : ''}" data-act="sweepAll" aria-label="${L('Scan semua port', 'Scan all ports')}">${busy ? '<i></i>' : ic(D.search)}</button>`
		);
	},
	shield: () => {
		const item = (icon, title, sub, extra = '', attr = '') => `<${attr ? 'button' : 'div'} class="fx-row fx-feat" ${attr}><i>${icon}</i><span><b>${title}</b>${sub}</span>${extra}</${attr ? 'button' : 'div'}>`;
		const text = (v) => `<small>${v}</small>`;
		const group = (...rows) => `<div class="fx-group fx-pair">${rows.join('')}</div>`;
		const arpRow = item(I.Shield, L('Perisai ARP', 'ARP shield'), text(L('Mantau & blokir serangan ARP spoofing secara real-time.', 'Monitor and block ARP spoofing in real time.')), sw(s.arp, 'arp', 'ARP'));
		const lockRow = item(I.Lock, L('Kunci Jaringan', 'Network lock'), (s.lock ? `<small class="fx-count-blocked">${L('1 perangkat diblokir', '1 device blocked')}</small>` : '') + text(L('Kunci jaringan biar perangkat baru yang gak dikenal gak bisa nyelonong.', 'Keep unknown new devices out of your network.')), sw(s.lock, 'lock', 'Lock'));
		return (
			bar(L('Perisai', 'Shield')) +
			// Dua-duanya off: gabung jadi satu grup, kayak Jadwal + MITM
			(s.arp || s.lock ? group(arpRow, s.arp ? activityCard() : '') + group(lockRow, s.lock ? blockedCard() : '') : group(arpRow, lockRow)) +
			group(
				item(I.Schedule, L('Jadwal Bandwidth', 'Bandwidth schedule'), text(L('Batasi kecepatan perangkat otomatis di jam-jam tertentu', 'Limit device speed at set hours')), '', 'data-go="sched"'),
				item(I.Public, L('Pengawasan Internet', 'Internet monitor'), text(L('Pantau & filter trafik internet semua device', 'Monitor and filter all device traffic')), '', 'data-go="mitm"'),
			) +
			`<b class="fx-section">${L('Riwayat Serangan', 'Attack history')}</b>` +
			historyCard()
		);
	},
	sched: () =>
		`<div class="fx-shead"><button data-go="shield" aria-label="${L('Kembali', 'Back')}">${ic(D.back)}</button><h3>${L('Jadwal Bandwidth', 'Bandwidth schedule')}</h3></div>` +
		`<div class="fx-master"><i>${I.Schedule}</i><span><b>${L('Jalanin semua jadwal', 'Run all schedules')}</b><small>${s.master ? L(`${s.scheds.length} jadwal jalan otomatis tiap hari.`, `${s.scheds.length} schedules run automatically every day.`) : L('Semua jadwal lagi dijeda.', 'All schedules are paused.')}</small></span>${sw(s.master, 'master', L('Jalanin semua jadwal', 'Run all schedules'))}</div>` +
		(s.scheds.length ? `<div class="fx-group fx-slist">${s.scheds.map(schedRow).join('')}</div>` : `<div class="fx-sempty"><i>${I.Schedule}</i><b>${L('Belum ada jadwal', 'No schedules yet')}</b><small>${L('Tap + buat bikin jadwal baru.', 'Tap + to create a new schedule.')}</small></div>`) +
		`<button class="fx-fab fx-add" data-act="addSched" aria-label="${L('Tambah jadwal', 'Add schedule')}">${ic(ADD)}</button>`,
	add: () => {
		const { dev, back, from, to, limit } = s.draft;
		// perangkat yang dibuka dari Pemindai ditaruh paling depan
		const list = Array.from(devices.keys());
		if (s.draft.first >= 0) list.unshift(...list.splice(s.draft.first, 1));
		return (
			`<div class="fx-ahead"><button data-go="${back}" aria-label="${L('Tutup', 'Close')}">${ic(D.close)}</button><h3>${L('Jadwal Baru', 'New schedule')}</h3></div>` +
			`<b class="fx-label">${L('Pilih Perangkat', 'Choose a device')}</b><div class="fx-chips">${list.map((i) => `<button data-act="pickDev" data-v="${i}" aria-pressed="${i === dev}">${ic(D.devices)}${devName(i)}</button>`).join('')}</div><hr>` +
			`<div class="fx-cols fx-timehead"><b class="fx-label">${L('Atur Waktu', 'Set time')}</b><span>${L('Durasi', 'Duration')}: ${duration(from, to)}</span></div>` +
			`<div class="fx-times">${timeBox('from', L('Mulai', 'Start'))}${timeBox('to', L('Selesai', 'End'))}</div><small>${L('Berlaku tiap hari', 'Repeats every day')}</small><hr>` +
			`<b class="fx-label">${L('Atur Batas Bandwidth', 'Set bandwidth limit')}</b><div class="fx-limit fx-slimit">${limiter(limit, 'draftLimit', [0, 25, 50, 75])}</div>` +
			`<button class="fx-save" data-act="saveSched" ${canSave() ? '' : 'disabled'}>${L('Simpan jadwal', 'Save schedule')}</button>`
		);
	},
	mitm: () => {
		const item = (icon, title, sub, extra = '', attr = '') => `<${attr ? 'button' : 'div'} class="fx-mcard" ${attr}><i>${icon}</i><span><b>${title}</b><small>${sub}</small></span>${extra}</${attr ? 'button' : 'div'}>`;
		return (
			`<div class="fx-mbar"><button data-go="shield" aria-label="${L('Kembali', 'Back')}">${ic(D.back)}</button><b>${L('Pengawasan', 'Monitoring')}</b></div><h3 class="fx-mtitle">${L('Pengawasan', 'Monitoring')}</h3>` +
			'<div class="fx-group fx-mgroup">' +
			item(ic(D.router), L('Pengawasan Internet', 'Internet monitor'), L('Pantau & filter trafik internet semua device', 'Monitor and filter all device traffic'), sw(s.mitm, 'mitm', L('Pengawasan Internet', 'Internet monitor'))) +
			item(I.LockOpen, L('Full Bump (HTTPS penuh)', 'Full Bump (full HTTPS)'), s.bump ? L('HTTPS dibuka penuh, device wajib pasang sertifikat CA', 'Full HTTPS inspection, the device must install the CA') : L('Buat HTTPS, cuma domain yang kelihatan', 'For HTTPS, only the domain is visible'), sw(s.bump, 'bump', 'Full Bump')) +
			item(I.Shield, 'Export CA (QR)', L('Scan dari device yang dipantau buat unduh sertifikat', 'Scan from the monitored device to download the certificate'), '', 'data-act="ca"') +
			'</div>' +
			`<div class="fx-mhd"><b>${L('Filter Domain', 'Domain filters')}</b><button data-act="addRule">${ic(ADD)}${L('Tambah', 'Add')}</button></div>` +
			(s.rules.length ? `<div class="fx-group fx-slist">${s.rules.map(ruleRow).join('')}</div>` : `<div class="fx-sempty fx-mempty"><i>${ic(D.filter)}</i><b>${L('Belum ada filter', 'No filters yet')}</b><small>${L('Tambah pola domain buat blokir, catat, atau alihin trafik.', 'Add a domain pattern to block, log, or redirect traffic.')}</small></div>`) +
			`<div class="fx-mhd"><b>${L('Aktivitas Terbaru', 'Recent activity')}</b></div><div class="fx-group fx-slist">${[0, 1, 2].map(mdevCard).join('')}</div>`
		);
	},
	adb: termScreen,
	paywall: () =>
		`<div class="fx-mbar"><button data-go="setting" aria-label="${L('Tutup', 'Close')}">${ic(D.close)}</button></div>` +
		`<div class="fx-periods">${PERIODS.map(([n], i) => `<button data-act="period" data-v="${i}" aria-pressed="${i === s.period}">${n}</button>`).join('')}</div>` +
		planCard(0) +
		planCard(1) +
		compare() +
		`<div class="fx-buybar"><button data-act="buy">${L('Beli seharga', 'Buy for')} ${price(s.plan)}</button><small>${L('Pembayaran diproses oleh Midtrans.', 'Payments are processed by Midtrans or Creem.')}</small></div>`,
	done: () =>
		`<div class="fx-done"><div class="fx-cat" aria-hidden="true"></div><h3>${s.bought > 1 ? L('Makasih ya udah dukung Netra!', 'Thanks for supporting Netra!') : L('Yeay, kamu resmi Premium!', 'Yay, you are Premium now!')}</h3><p>${L('Aktif sampai', 'Active until')} ${s.until}</p><button data-go="setting">${L('Cus, cobain', 'Let’s try it')}</button></div>`,
	setting: () =>
		`<h3 class="fx-stitle">${L('Pengaturan', 'Settings')}</h3>` +
		`<div class="fx-profile"><div class="fx-who"><i>N</i><span><b>${L('Pengguna Netra', 'Netra User')}</b><small>user@example.com</small></span>${gem}</div>` +
		`<em>${L('25 Desember 2026 – 24 Desember 2028', '25 December 2026 – 24 December 2028')}</em><hr><div class="fx-left">${[[23, L('bln', 'mo')], [28, L('hari', 'days')], [21, L('jam', 'hrs')], [10, L('mnt', 'min')]].map(([n, u]) => `<p><b>${n}</b>${u}</p>`).join('')}</div></div>` +
		group(row(SI.spark, 'Netra Premium', L('Lihat paket dan upgrade', 'See plans and upgrade'), '', 'upsell')) +
		group(
			row(SI.globe, L('Bahasa', 'Language'), L('Pilih bahasa tampilan aplikasi', 'Choose the app language'), val(LANGS()[s.lang][0]), 'sheetLang'),
			row(SI.palette, L('Tema', 'Theme'), L('Warna, animasi, dan skala tampilan', 'Colors, animation, and display scale'), '', 'openTheme'),
		) +
		group(row(SI.logout, L('Keluar', 'Sign out'), L('Keluar dari akun Google dan hentikan Netra di perangkat ini', 'Sign out of Google and stop Netra on this device'), '', '', 'danger')),
	theme: () =>
		`<div class="fx-mbar"><button data-go="setting" aria-label="${L('Kembali', 'Back')}">${ic(D.back)}</button><b>${L('Tema', 'Theme')}</b></div><h3 class="fx-mtitle">${L('Tema', 'Theme')}</h3>` +
		group(row(SI.palette, L('Mode tema', 'Theme mode'), L('Pilih tampilan terang, gelap, atau ikuti sistem', 'Light, dark, or follow the system'), val(MODES()[s.mode][0]), 'sheetMode')) +
		group(
			row(SI.spark, L('Warna Dinamis', 'Dynamic color'), L('Ambil warna dari wallpaper (Android 12+)', 'Take colors from the wallpaper (Android 12+)'), sw(s.dynamic, 'dynamic', L('Warna Dinamis', 'Dynamic color'))),
			s.dynamic ? '' : row(SI.dropper, L('Warna Utama', 'Primary color'), L('Pilih warna dasar tema aplikasi', 'Pick the base color'), `<u class="fx-dot" style="background:${s.seed}"></u>`, 'colorDlg'),
			s.dynamic ? '' : row(SI.cards, L('Gaya Palet', 'Palette style'), L('Atur cara warna dibentuk dari warna utama', 'How colors are built from the primary color'), val(s.palette), 'menu'),
			row(SI.contrast, L('Mode AMOLED', 'AMOLED mode'), L('Latar hitam pekat di tema gelap', 'Pure black background in dark theme'), sw(s.amoled, 'amoled', 'AMOLED')),
		) +
		(s.menu && !s.dynamic ? `<div class="fx-menu fx-palmenu">${PAL.map((n) => `<button role="menuitemradio" data-act="palette" data-v="${n}" aria-checked="${s.palette === n}">${n}<i></i></button>`).join('')}</div>` : '') +
		group(
			row(SI.palette, L('Animasi halaman', 'Page animation'), '', val(PAGE_ANIMS()[s.pageAnim][0]), 'sheetPage'),
			row(SI.cards, L('Animasi bottom bar', 'Bottom bar animation'), '', val(BAR_ANIMS()[s.barAnim][0]), 'sheetBar'),
		) +
		`<div class="fx-scale"><p><b>${L('Skala tampilan', 'Display scale')}</b><output>${scalePct()}%</output></p><div class="fx-slider" style="--p:${s.scale / 6}"><span></span>${'<i></i>'.repeat(7)}<input type="range" min="0" max="6" value="${s.scale}" aria-label="${L('Skala tampilan', 'Display scale')}"></div></div>`,
};

const dialogs = {
	upsell: () =>
		`<i class="fx-grip"></i><div class="fx-upsell"><img src="/netra-upsell.webp" alt=""><h4>Upsss!!</h4><p>${L('Fitur ini hanya ada di premium nih, mau coba upgrade biar bisa akses sepuasnya?', 'This feature is Premium only. Want to upgrade and use it as much as you like?')}</p><button type="button" class="fx-go" data-act="paywall">${L('Oke, boleh', 'Sure')}</button><button type="button" data-act="close">${L('Ga dulu', 'Not now')}</button></div>`,
	all: () => `<h4 class="accent">${L('Atur Semua Perangkat', 'Control all devices')}</h4><p>${L('Pasang satu batas kecepatan buat semua perangkat', 'Apply one speed limit to every device')}</p>` + `<div class="fx-limit"><p>${L('Atur Batas Kecepatan', 'Set speed limit')}</p>${limiter(s.all, 'limitAll')}</div>` + `<div class="fx-actions"><button type="button" data-act="close">${L('Tutup', 'Close')}</button></div>`,
	time: () =>
		`<h4>${s.dlg.key === 'from' ? L('Mulai', 'Start') : L('Selesai', 'End')}</h4><div class="fx-clock">${['h', 'm'].map((k) => `<button type="button" data-act="dialMode" data-v="${k}" aria-pressed="${s.dlg.mode === k}">${pad(s.dlg[k])}</button>`).join('<b>:</b>')}</div>${dial()}` +
		`<div class="fx-actions"><button type="button" data-act="close">${L('Batal', 'Cancel')}</button><button type="button" data-act="setTime">OK</button></div>`,
	bump: () =>
		`<h4>${L('Yakin mau aktifin full bump?', 'Turn on full bump?')}</h4><p>${L('Full bump bakal mendekripsi HTTPS dari device yang dipantau. Pasang dulu sertifikat CA Netra di device itu, dan pastikan pemilik device (mis. anak) udah tahu dan setuju. Tanpa CA terpasang, koneksi HTTPS dari device itu bakal gagal.', 'Full bump decrypts HTTPS from monitored devices. First install the Netra CA certificate on that device, and make sure its owner (e.g. your child) knows and agrees. Without the CA installed, HTTPS connections from that device will fail.')}</p>` +
		`<div class="fx-actions"><button type="button" data-act="close">${L('Batal', 'Cancel')}</button><button type="button" data-act="bumpOn">${L('Aktifin', 'Turn on')}</button></div>`,
	ca: () =>
		`<h4>${L('Pasang Sertifikat CA', 'Install CA certificate')}</h4><p>${L('Scan QR ini dari device yang dipantau (harus satu WiFi), terus pasang sertifikat yang udah diunduh.', 'Scan this QR from the monitored device (same Wi-Fi), then install the downloaded certificate.')}</p>${fakeQr()}<code>http://192.168.1.2:8765/data/local/tmp/netra-ca.crt</code>` +
		`<div class="fx-actions"><button type="button" data-act="close">${L('Tutup', 'Close')}</button></div>`,
	filter: () => {
		const d = s.dlg;
		const seg = (act, value, items) => `<div class="fx-seg">${items.map(([v, t]) => `<button type="button" data-act="${act}" data-v="${v}" aria-pressed="${v === value}">${t}</button>`).join('')}</div>`;
		const field = (key, label) => `<input data-f="${key}" value="${esc(d[key])}" placeholder="${label}" aria-label="${label}" autocomplete="off" autocapitalize="off" spellcheck="false">`;
		return (
			`<i class="fx-grip"></i><h4>${ic(ADD)}${L('Tambah Filter Domain', 'Add domain filter')}</h4>` +
			field('domain', L('Domain (mis. *.tiktok.com)', 'Domain (e.g. *.tiktok.com)')) +
			seg('ruleAction', d.action, [['block', 'Block'], ['log', L('Log saja', 'Log only')], ['redirect', 'Redirect']]) +
			(d.action !== 'redirect' ? '' : `<b>${L('Tujuan redirect', 'Redirect target')}</b>` + seg('ruleTarget', d.target, [['url', L('URL kustom', 'Custom URL')], ['portal', 'Netra Portal']]) +
				(d.target === 'url' ? field('url', L('URL atau domain tujuan', 'Target URL or domain')) + `<small>${L('Masukin domain atau URL HTTP(S) lengkap.', 'Enter a domain or a full HTTP(S) URL.')}</small>` : `<small>${L('Nampilin halaman portal bawaan Netra langsung dari proxy Go.', 'Shows the built-in Netra portal page straight from the Go proxy.')}</small>`)) +
			field('note', L('Catatan (opsional)', 'Note (optional)')) +
			`<div class="fx-sheetbtns"><button type="button" data-act="close">${L('Batal', 'Cancel')}</button><button type="submit" data-act="saveRule" ${ruleOk() ? '' : 'disabled'}>${L('Simpan', 'Save')}</button></div>`
		);
	},
	lang: optSheet,
	mode: optSheet,
	pageAnim: optSheet,
	barAnim: optSheet,
	color: () =>
		`<h4>${L('Pilih Warna Utama', 'Pick primary color')}</h4><div class="fx-swatches">${SWATCHES.map((c) => `<button type="button" data-act="swatch" data-v="${c}" aria-label="${c}" aria-pressed="${s.dlg.color.toUpperCase() === c}" style="background:${c}"></button>`).join('')}</div>` +
		`<input data-hex maxlength="7" value="${esc(s.dlg.color)}" aria-label="#RRGGBB" autocomplete="off">` +
		`<div class="fx-actions"><button type="button" data-act="close">${L('Batal', 'Cancel')}</button><button type="button" data-act="setColor">${L('Pilih', 'Select')}</button></div>`,
	name: () => `<h4>${L('Ganti Nama Perangkat', 'Rename device')}</h4><p>${nameOf(s.dlg.i)}</p>` + `<input maxlength="24" autocomplete="off" value="${esc(s.names[s.dlg.i] || '')}" placeholder="${L('Misal: Ayah, Bunda', 'e.g. Dad, Mom')}" aria-label="${L('Ganti Nama Perangkat', 'Rename device')}">` + `<div class="fx-actions"><button type="button" data-act="close">${L('Batal', 'Cancel')}</button><button type="submit" data-act="save">${L('Simpan', 'Save')}</button></div>`,
};
const renderDialog = (phone, keep) => {
	if (!s.dlg) return;
	// Leave an open rename dialog untouched: re-inserting it would drop focus
	if (keep) return;
	const title = { all: L('Atur Semua Perangkat', 'Control all devices'), name: L('Ganti Nama Perangkat', 'Rename device'), time: L('Atur Waktu', 'Set time'), ca: L('Pasang Sertifikat CA', 'Install CA certificate'), filter: L('Tambah Filter Domain', 'Add domain filter'), bump: L('Aktifin full bump', 'Turn on full bump'), color: L('Pilih Warna Utama', 'Pick primary color'), upsell: 'Netra Premium' }[s.dlg.type] || SHEETS[s.dlg.type]().title;
	phone.insertAdjacentHTML('beforeend', `<div class="fx-overlay ${s.dlg.type === 'filter' || s.dlg.type === 'upsell' || SHEETS[s.dlg.type] ? 'fx-bottom' : 'fx-center'}" data-dlg="${s.dlg.type}"><button class="fx-scrim" data-act="close" aria-label="${L('Tutup', 'Close')}"></button><form class="fx-dlg" role="dialog" aria-label="${title}">${dialogs[s.dlg.type]()}</form></div>`);
	if (s.dlg.type === 'name') phone.querySelector('.fx-dlg input')?.focus({ preventScroll: true });
};

const animateWaves = () => {
	drawWaves(view);
	if (sweeper) requestAnimationFrame(animateWaves);
};
const applySearch = () => {
	const q = (s.q || '').trim().toLowerCase();
	view.querySelectorAll('[data-s]').forEach((e) => (e.hidden = !e.dataset.s.includes(q)));
};
let shownScreen = '',
	shownTab = '';
// Animasi kucing di layar sukses, player-nya baru dimuat pas dibutuhin
let cat;
const playCat = async () => {
	cat?.destroy();
	cat = null;
	const box = view.querySelector('.fx-cat');
	if (!box) return;
	const { default: lottie } = await import('lottie-web/build/player/lottie_light');
	if (!box.isConnected || box.firstChild) return;
	const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
	cat = lottie.loadAnimation({ container: box, renderer: 'svg', loop: true, autoplay: !still, path: '/netra-thanks.json' });
	if (still) cat.addEventListener('DOMLoaded', () => cat.goToAndStop(100, true));
};
const render = () => {
	const y = view.scrollTop;
	const x = view.querySelector('.fx-chips')?.scrollLeft || 0;
	if (s.screen === 'adb') ensureSession();
	view.innerHTML = screens[s.screen]();
	view.classList.toggle('fx-tty', s.screen === 'adb');
	playCat();
	view.scrollTop = y;
	const chips = view.querySelector('.fx-chips');
	if (chips) chips.scrollLeft = x;
	view.classList.toggle('fx-adding', s.screen === 'add');
	root.querySelector('.fx-nav').hidden = ['add', 'paywall', 'done', 'adb'].includes(s.screen);
	view.classList.toggle('fx-scan', s.screen === 'scan' || s.screen === 'port');
	applySearch();
	drawWaves(view);
	const dev = s.jump && view.querySelector('.fx-dev.open');
	if (dev) view.scrollTop += dev.getBoundingClientRect().top - view.querySelector('.fx-net').getBoundingClientRect().bottom - 8;
	s.jump = false;
	view.onscroll?.();
	const out = view.querySelector('.tt-out');
	if (out) out.scrollTop = out.scrollHeight;
	const phone = root.querySelector('.fx-phone');
	const old = phone.querySelector('.fx-overlay');
	const keep = s.dlg?.type === 'name' && old?.dataset.dlg === 'name' ? old : null;
	if (!keep) old?.remove();
	renderDialog(phone, keep);
	if (s.sheet) {
		const popup = [L('Popup konfirmasi bakal muncul sendiri pas dibutuhkan.', 'A confirmation popup appears when needed.'), L('Tap "Grant" di popup itu.', 'Tap "Grant" on that popup.')];
		const manager = (n) => [L(`Buka ${n} Manager dulu.`, `Open ${n} Manager first.`), L('Masuk ke menu Superuser.', 'Go to the Superuser menu.'), L('Nyalain akses buat Netra.', 'Turn on access for Netra.')];
		const guides = [
			['Magisk', popup],
			['KernelSU', manager('KernelSU')],
			['APatch', manager('APatch')],
		]
			.map(([n, steps]) => `<div class="fx-guide"><div><i><img src="${P[n.toLowerCase()]}" alt=""></i><b>${n}</b></div><ol>${steps.map((t) => `<li>${t}</li>`).join('')}</ol></div>`)
			.join('');
		phone.insertAdjacentHTML(
			'beforeend',
			`<div class="fx-overlay"><button class="fx-scrim" data-act="sheet" aria-label="${L('Tutup', 'Close')}"></button><div class="fx-sheet" role="dialog" aria-label="${L('Kasih Akses Root', 'Grant root access')}"><button class="fx-handle" data-act="sheet" aria-label="${L('Tutup', 'Close')}"></button><h4>${I.Info}${L('Kasih Akses Root', 'Grant root access')}</h4><p>${L('Pilih yang sesuai sama aplikasi root di HP kamu ya.', 'Pick the root app on your phone.')}</p><div class="fx-group">${guides}</div><div class="fx-tip">${I.Info}<span>${L('Udah kasih akses? Balik lagi ke Netra, statusnya otomatis ke-update kok.', 'Granted it? Return to Netra and the status updates itself.')}</span></div></div></div>`,
		);
	}
	const tab = { paywall: 'setting', done: 'setting', theme: 'setting', port: 'scan', sched: 'shield', add: 'shield', mitm: 'shield', adb: 'scan' }[s.screen] || s.screen;
	const cls = phone.classList;
	cls.toggle('fx-force-light', s.mode === 1);
	cls.toggle('fx-force-dark', s.mode === 2);
	cls.toggle('fx-seeded', !s.dynamic);
	cls.toggle('fx-no-amoled', !s.amoled);
	const muted = { Neutral: 45, Monochrome: 0 }[s.palette] ?? 100;
	phone.style.setProperty('--seed', `color-mix(in srgb, ${s.seed} ${muted}%, #777)`);
	view.style.setProperty('--scale', scalePct() / 100);
	if (s.screen !== shownScreen) {
		view.dataset.anim = '';
		if (shownScreen) {
			void view.offsetWidth; // ulang animasi
			view.dataset.anim = s.pageAnim;
		}
		shownScreen = s.screen;
	}
	const moved = shownTab && shownTab !== tab;
	shownTab = tab;
	root.querySelectorAll('.fx-nav button').forEach((b) => {
		const on = b.dataset.go === tab;
		const name = { home: 'Home', scan: 'Scan', shield: 'Shield', setting: 'Settings' }[b.dataset.go];
		b.setAttribute('aria-current', String(on));
		b.dataset.anim = on && moved ? BAR_ANIMS()[s.barAnim][0] : '';
		b.dataset.label ||= b.textContent.trim();
		b.innerHTML = `<i class="ni">${I[on ? name : name + 'Outlined']}</i>${on ? `<span>${b.dataset.label}</span>` : ''}`;
	});
};
const go = (id) => {
	s.sheet = false;
	s.dlg = null;
	s.q = null;
	s.menu = false;
	s.termDev = -1;
	if (id === 'limit') Object.assign(s, { scanned: true, open: 3, net: false, jump: true });
	s.screen =
		id === 'limit' ? 'scan'
			: id === 'lock' ? 'shield'
				: id;
	view.scrollTop = 0;
	render();
};
bindTerm(view, () => render(), () => go('port'));
const acts = {
	upsell: () => (s.dlg = { type: 'upsell' }),
	paywall: () => {
		s.dlg = null;
		s.screen = 'paywall';
		view.scrollTop = 0;
	},
	plan: (v) => (s.plan = +v),
	period: (v) => (s.period = +v),
	buy: () => {
		const end = new Date(Date.now() + PERIODS[s.period][1] * 864e5);
		s.until = end.toLocaleDateString(L('id-ID', 'en-US'), { day: 'numeric', month: 'long', year: 'numeric' });
		s.bought++;
		s.screen = 'done';
		view.scrollTop = 0;
	},
	sheet: () => (s.sheet = !s.sheet),
	root: (v) => (s.root = v),
	scan: () => {
		if (s.scanning) return;
		s.q = null;
		Object.assign(s, { scanned: true, scanning: true, open: -1, net: true });
		const start = performance.now();
		const tick = () => {
			const ms = Math.min(SCAN_MS, Math.round(performance.now() - start));
			if (ms === SCAN_MS) {
				s.scanning = false;
				if (s.screen === 'scan') render();
				return;
			}
			const n = view.querySelector('.fx-count'),
				t = view.querySelector('.fx-ms');
			if (n) n.textContent = Math.round((ms / SCAN_MS) * TOTAL);
			if (t) t.textContent = ms;
			requestAnimationFrame(tick);
		};
		requestAnimationFrame(tick);
	},
	net: () => (s.net = !s.net),
	open: (v) => {
		s.open = s.open === +v ? -1 : +v;
		s.net = s.open === -1;
		s.jump = s.open !== -1;
	},
	limit: (v) => (s.limit[s.open] = +v),
	all: () => (s.dlg = { type: 'all' }),
	limitAll: (v) => {
		s.all = +v;
		s.limit = devices.map(() => s.all);
	},
	rename: (v) => (s.dlg = { type: 'name', i: +v }),
	save: () => {
		s.names[s.dlg.i] = root.querySelector('.fx-dlg input').value.trim();
		s.dlg = null;
	},
	close: () => (s.dlg = null),
	sweep: (v) => sweep([+v]),
	sweepAll: () => !s.ports.includes(1) && sweep(ORDER),
	menu: () => (s.menu = !s.menu),
	filter: (v) => (s.filter = v),
	pfilter: (v) => (s.pfilter = v),
	qopen: () => (s.q = ''),
	qclose: () => (s.q = null),
	arp: () => (s.arp = !s.arp),
	lock: () => (s.lock = !s.lock),
	master: () => (s.master = !s.master),
	addSched: (v) => {
		const dev = v === undefined ? -1 : +v;
		s.draft = { ...newDraft(dev, s.screen), first: dev };
		s.screen = 'add';
		s.q = null;
		view.scrollTop = 0;
	},
	pickDev: (v) => (s.draft.dev = +v),
	draftLimit: (v) => (s.draft.limit = +v),
	pickTime: (key) => {
		const t = toMin(s.draft[key]);
		s.dlg = { type: 'time', key, mode: 'h', h: Math.floor(t / 60), m: t % 60 };
	},
	dialMode: (v) => (s.dlg.mode = v),
	dial: (v) => {
		if (s.dlg.mode === 'h') Object.assign(s.dlg, { h: +v, mode: 'm' });
		else s.dlg.m = +v;
	},
	setTime: () => {
		s.draft[s.dlg.key] = `${pad(s.dlg.h)}:${pad(s.dlg.m)}`;
		s.dlg = null;
	},
	saveSched: () => {
		if (!canSave()) return;
		const { dev, from, to, limit } = s.draft;
		s.scheds.push({ dev, from, to, limit });
		s.screen = 'sched';
		view.scrollTop = 0;
	},
	delSched: (v) => s.scheds.splice(+v, 1),
	mitm: () => {
		s.mitm = !s.mitm;
		s.cleared = [];
	},
	bump: () => {
		if (s.bump) s.bump = false;
		else s.dlg = { type: 'bump' };
	},
	bumpOn: () => {
		s.bump = true;
		s.dlg = null;
	},
	ca: () => (s.dlg = { type: 'ca' }),
	addRule: () => (s.dlg = newRule()),
	ruleAction: (v) => (s.dlg.action = v),
	ruleTarget: (v) => (s.dlg.target = v),
	saveRule: () => {
		if (!ruleOk()) return;
		const { domain, action, target, url, note } = s.dlg;
		s.rules.push({ domain: domain.trim(), action, target, url: url.trim(), note: note.trim() });
		s.dlg = null;
	},
	delRule: (v) => s.rules.splice(+v, 1),
	mdev: (v) => (s.mdev = s.mdev === +v ? -1 : +v),
	clearLog: (v) => s.cleared.push(+v),
	termMenu: (v) => (s.termDev = s.termDev === +v ? -1 : +v),
	connect: (v) => {
		const [i, port] = v.split(':');
		openSession(isAdb(port) ? `${devices[i][0]}:${port}` : '');
		s.screen = 'adb';
	},
	...termActs(view),
	openTheme: () => {
		s.screen = 'theme';
		view.scrollTop = 0;
	},
	sheetLang: () => (s.dlg = { type: 'lang' }),
	sheetMode: () => (s.dlg = { type: 'mode' }),
	sheetPage: () => (s.dlg = { type: 'pageAnim' }),
	sheetBar: () => (s.dlg = { type: 'barAnim' }),
	pickOpt: (v) => {
		s[s.dlg.type] = +v;
		s.dlg = null;
	},
	dynamic: () => (s.dynamic = !s.dynamic),
	amoled: () => (s.amoled = !s.amoled),
	colorDlg: () => (s.dlg = { type: 'color', color: s.seed }),
	swatch: (v) => (s.dlg.color = v),
	setColor: () => {
		if (/^#[0-9a-f]{6}$/i.test(s.dlg.color)) s.seed = s.dlg.color.toUpperCase();
		s.dlg = null;
	},
	palette: (v) => (s.palette = v),
};

view.onscroll = () => view.classList.toggle('fx-scrolled', view.scrollTop > 48);
view.addEventListener('keydown', (e) => {
	if (e.target.matches('.fx-devhead') && (e.key === 'Enter' || e.key === ' ')) {
		e.preventDefault();
		e.target.click();
	}
});
root.addEventListener('input', (e) => {
	if (!e.target.dataset.f || s.dlg?.type !== 'filter') return;
	s.dlg[e.target.dataset.f] = e.target.value;
	root.querySelector('[data-act="saveRule"]').disabled = !ruleOk();
});
root.addEventListener('input', (e) => {
	if (e.target.dataset.hex !== undefined) s.dlg.color = e.target.value;
	if (e.target.type === 'range') {
		s.scale = +e.target.value;
		view.style.setProperty('--scale', scalePct() / 100);
		view.querySelector('.fx-slider').style.setProperty('--p', s.scale / 6);
		view.querySelector('.fx-scale output').textContent = `${scalePct()}%`;
	}
});
view.addEventListener('input', (e) => {
	if (!e.target.matches('.fx-q')) return;
	s.q = e.target.value;
	applySearch();
});
// skala HP ngikutin tinggi layar (header 64px + jarak)
const fit = () => root.querySelector('.fx-phone').style.setProperty('--z', Math.min(1, Math.max(0.6, (innerHeight - 80) / 780)).toFixed(3));
addEventListener('resize', fit);
fit();
root.addEventListener('submit', (e) => e.preventDefault());
root.addEventListener('keydown', (e) => {
	if (e.key === 'Escape' && s.dlg) {
		s.dlg = null;
		render();
	}
});
root.addEventListener('click', (e) => {
	const el = e.target.closest('[data-card],[data-go],[data-act]');
	if (s.menu && !e.target.closest('.fx-menu, [data-act="menu"]')) {
		s.menu = false;
		if (!el) render();
	}
	if (s.termDev !== -1 && !e.target.closest('.fx-termmenu, [data-act="termMenu"]')) {
		s.termDev = -1;
		if (!el) render();
	}
	if (!el) return;
	const { card: c, go: g, act, v } = el.dataset;
	if (c) {
		root.querySelectorAll('[data-card]').forEach((b) => b.setAttribute('aria-pressed', String(b === el)));
		go(c);
		if (matchMedia('(max-width: 900px)').matches) root.querySelector('.fx-phone').scrollIntoView({ block: 'nearest' });
	} else if (g) go(g);
	else {
		if (act !== 'menu') s.menu = false;
		if (act === 'connect') s.termDev = -1;
		acts[act](v);
		if (act === 'termKey' && keepsView(v)) return;
		render();
		if (act === 'termKeyboard') focusTerm(view);
		if (act === 'qopen') view.querySelector('.fx-q')?.focus({ preventScroll: true });
	}
});
setInterval(() => {
	s.speed = [...s.speed.slice(1), 8 + Math.random() * 54];
	view.querySelectorAll('polyline').forEach((p) => {
		const k = p.getAttribute('class');
		p.setAttribute('points', points(k));
		p.previousElementSibling.setAttribute('d', `M0,70 L${points(k)} L230,70Z`);
	});
	view.querySelectorAll('[data-k]').forEach((e) => (e.textContent = `${Math.round(s.speed.at(-1) * e.dataset.k * 12)} KB/s`));
}, 1000);
render();