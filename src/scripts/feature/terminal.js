// Netra Shell: semua sesi dan output di sini simulasi
import { L } from './i18n.js';

const sessions = [];
let cur = 0, drawer = false, ctrl = false, alt = false, count = 0, at = 0;

const esc = (t) => t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const prompt = (x) => (x.target ? 'sim:/ $ ' : '/ # ');

// Isi folder karangan, bukan dari perangkat asli
const LS = [
    'acct cache etc proc sys',
    'apex config init product system',
    'bin data linkerconfig sdcard vendor',
    'bugreports dev mnt storage',
]
    .map((row) => row.split(' ').map((c, i) => (i < 4 ? c.padEnd(13) : c)).join('').trimEnd())
    .join('\n');

export const openSession = (target = '') => {
    const n = ++count;
    sessions.push({
        target,
        title: target || `${L('Lokal', 'Local')} #${n}`,
        out: [
            L('Selamat datang di Netra Shell!', 'Welcome to Netra Shell!'),
            '',
            `${L('Terhubung', 'Connected')} -> ${target || L('lokal (root)', 'local (root)')}`,
            L("Ketik 'clear' untuk bersihkan layar, 'exit' untuk keluar sesi.", "Type 'clear' to clear the screen, 'exit' to end the session."),
            '',
        ],
        draft: '',
        hist: [],
    });
    cur = sessions.length - 1;
    at = 0;
    drawer = false;
};
export const ensureSession = () => sessions.length || openSession();

const reply = (x, cmd) => {
    const root = !x.target;
    const known = {
        ls: LS,
        pwd: '/',
        whoami: root ? 'root' : 'shell',
        id: root ? 'uid=0(root) gid=0(root) context=u:r:su:s0' : 'uid=2000(shell) gid=2000(shell) context=u:r:shell:s0',
        'getprop ro.product.model': root ? 'Netra Sim' : 'Android Sim',
        'adb version': 'Android Debug Bridge version 1.0.41\nVersion 35.0.2-sim',
        help: 'ls  pwd  id  whoami  adb version  getprop ro.product.model  clear  exit',
    };
    return known[cmd] ?? `/system/bin/sh: ${cmd.split(' ')[0]}: inaccessible or not found`;
};

// Balikin true kalau sesi terakhir ditutup
const run = (x) => {
    const cmd = x.draft.trim();
    x.draft = '';
    at = 0;
    if (cmd === 'clear') x.out = [];
    else if (cmd === 'exit') {
        sessions.splice(cur, 1);
        cur = Math.max(0, sessions.length - 1);
        return !sessions.length;
    } else {
        x.out.push(prompt(x) + cmd);
        if (cmd) {
            x.hist.push(cmd);
            x.out.push(reply(x, cmd));
        }
    }
    return false;
};

const KEYS = ['ESC', '☰', '≡', 'HOME', '↑', 'END', 'PGUP', 'TAB', 'CTRL', 'ALT', '←', '↓', '→', 'PGDN'];

export const termScreen = () => {
    const x = sessions[cur];
    if (!x) return '';
    const keys = KEYS.map((k) => {
        const on = (k === 'CTRL' && ctrl) || (k === 'ALT' && alt);
        return `<button data-act="termKey" data-v="${k}"${on ? ' aria-pressed="true"' : ''}${k === '☰' ? ` aria-label="${L('Daftar sesi', 'Sessions')}"` : ''}>${k}</button>`;
    }).join('');
    const side = drawer
        ? `<div class="tt-drawer"><div class="tt-list">${sessions.map((t, i) => `<button data-act="termPick" data-v="${i}" aria-current="${i === cur}">[${i + 1}] ${esc(t.title)}</button>`).join('')}</div>` +
        `<div class="tt-foot"><button data-act="termKeyboard">KEYBOARD</button><button data-act="termNew">NEW</button></div></div>` +
        `<button class="tt-scrim" data-act="termKey" data-v="☰" aria-label="${L('Tutup', 'Close')}"></button>`
        : '';
    return (
        `<div class="tt"><button class="tt-clr" data-act="termClear">CLR</button><div class="tt-out">${esc(x.out.join('\n'))}\n` +
        `<label class="tt-line"><span>${prompt(x)}</span><input class="tt-in" value="${esc(x.draft)}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${L('Perintah', 'Command')}"></label></div>` +
        `<div class="tt-keys">${keys}</div><button class="tt-back" data-go="port" aria-label="${L('Kembali', 'Back')}"></button>${side}</div>`
    );
};

export const focusTerm = (view) => view.querySelector('.tt-in')?.focus({ preventScroll: true });

export const bindTerm = (view, redraw, leave) => {
    view.addEventListener('input', (e) => {
        if (!e.target.matches('.tt-in')) return;
        const x = sessions[cur];
        const c = e.data?.toLowerCase();
        if (ctrl && (c === 'c' || c === 'l')) {
            ctrl = false;
            if (c === 'l') x.out = [];
            else x.out.push(prompt(x) + e.target.value.replace(e.data, '') + '^C');
            x.draft = '';
            redraw();
            focusTerm(view);
        } else x.draft = e.target.value;
    });
    view.addEventListener('keydown', (e) => {
        if (!e.target.matches('.tt-in') || e.key !== 'Enter') return;
        e.preventDefault();
        if (run(sessions[cur])) return leave();
        redraw();
        focusTerm(view);
    });
};

const press = (k, view) => {
    const x = sessions[cur];
    const out = view.querySelector('.tt-out');
    if (k === '☰') drawer = !drawer;
    else if (k === 'CTRL') ctrl = !ctrl;
    else if (k === 'ALT') alt = !alt;
    else if (k === 'ESC') x.draft = '';
    else if (k === '↑' || k === '↓') {
        at = Math.max(0, Math.min(x.hist.length, at + (k === '↑' ? 1 : -1)));
        x.draft = at ? x.hist.at(-at) : '';
    } else if (k === 'TAB') {
        const hit = ['ls', 'pwd', 'id', 'whoami', 'adb version', 'getprop ro.product.model', 'clear', 'exit'].find((c) => x.draft && c.startsWith(x.draft));
        if (hit) x.draft = hit;
    } else if (k === 'PGUP' || k === 'PGDN') out.scrollTop += (k === 'PGUP' ? -1 : 1) * out.clientHeight;
    else {
        // HOME, END, panah kiri/kanan: geser kursor tanpa render ulang
        const input = view.querySelector('.tt-in');
        const p = input.selectionStart;
        const to = { HOME: 0, END: input.value.length, '←': Math.max(0, p - 1), '→': p + 1 }[k];
        if (to === undefined) return;
        input.focus({ preventScroll: true });
        input.setSelectionRange(to, to);
    }
};

// Tombol yang cuma gerakin kursor/scroll gak boleh render ulang
export const keepsView = (k) => ['≡', 'HOME', 'END', '←', '→', 'PGUP', 'PGDN'].includes(k);
export const termActs = (view) => ({
    termKey: (k) => press(k, view),
    termPick: (v) => ((cur = +v), (drawer = false), (at = 0)),
    termNew: () => openSession(),
    termClear: () => (sessions[cur].out = []),
    termKeyboard: () => (drawer = false),
});