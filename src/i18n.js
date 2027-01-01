// Ganti link download & email di sini
export const EMAIL = 'support@netrasec.org';
export const DOWNLOAD = 'https://github.com/naheeju/Netra/releases/latest';
export const t = {
    id: {
        other: 'en', nav: ['Fitur', 'Harga', 'FAQ'],
        sub: 'Netra adalah aplikasi keamanan jaringan berbasis root buat Android. Pantau dan jagain jaringan rumah langsung dari HP.',
        cta: 'Download APK', see: 'Lihat fitur', root: 'Butuh Android yang sudah root (Magisk, KernelSU, APatch, atau lainnya).',
        fTitle: 'Semua urusan jaringan, satu app',
        features: [
            ['Scan LAN', 'Lihat semua perangkat di Wi-Fi atau Ethernet kamu, di bawah 1 detik.*'],
            ['Shield', 'Serangan dideteksi realtime, langsung ditangkis, dan kamu dikabarin.'],
            ['Kunci Wi-Fi', 'Perangkat asing ditahan seperti whitelist. Ada notifikasi realtime.'],
            ['Monitor trafik anak', 'Catat, blokir, atau alihkan situs judol, porno, dan lainnya sesuai aturanmu.'],
            ['Batasi bandwidth', 'Atur kecepatan internet anak ke 0, 25, 50, 75, atau 100%.'],
            ['Pemeriksaan Port (Enterprise)', 'Cek port yang terbuka di perangkat LAN kamu sendiri.'],
            ['Akses Jarak Jauh (Enterprise)', 'Kelola perangkat dari jarak jauh lewat jaringan lokal.']],
        note: '*Hasil tergantung perangkat dan ukuran jaringan.',
        cTitle: 'Adem dipakai seharian',
        compat: 'Dirancang buat jalan 24/7 tanpa bikin HP panas. Dual stack (IPv4 dan IPv6). Untuk Android 8 sampai terbaru, sudah diuji di Android 11 (Magisk) dan Android 16 (KernelSU).',
        pTitle: 'Pilih paketmu', pNote: 'Bayar sekali per periode, tanpa tagihan otomatis. Pilih dan bayar paket langsung di aplikasi.',
        periods: ['Minggu', 'Bulan', 'Tahun'],
        plans: [['pro', 'Pro', ['Rp29.000', 'Rp49.000', 'Rp439.000'], 'Semua fitur, kecuali pemeriksaan port dan akses jarak jauh ke perangkat.'], ['enterprise', 'Enterprise', ['Rp299.000', 'Rp499.000', 'Rp4.499.000'], 'Semua fitur Pro, plus pemeriksaan port dan akses jarak jauh ke perangkat.']],
        buy: 'Pembelian lewat aplikasi Netra', qTitle: 'Sering ditanya',
        faq: [
            ['Netra itu buat siapa?', 'Admin jaringan, keluarga yang mengelola jaringan rumah, dan perusahaan yang mengelola jaringannya sendiri.'],
            ['Harus root?', 'Iya. Netra butuh akses root lewat Magisk, KernelSU, APatch, atau lainnya.'],
            ['Boleh dipakai di jaringan mana?', 'Cuma jaringan dan perangkat milikmu, atau yang pemiliknya sudah kasih izin.'],
            ['Boleh mantau diam-diam?', 'Enggak. Yang dipantau harus tahu. Di kantor wajib ada kebijakan tertulis, dan anak dipantau oleh orang tua atau walinya.'],
            ['Bedanya Pro dan Enterprise?', 'Enterprise punya semua fitur Pro, plus pemeriksaan port dan akses jarak jauh ke perangkat.'],
            ['Data saya dikirim ke server?', 'Cuma data akun Google dan lisensi. Hasil scan dan catatan pemantauan tetap di HP kamu.'],
            ['Bakal ditagih otomatis?', 'Enggak. Kalau masa aktif habis, kamu sendiri yang menentukan mau lanjut atau enggak.'],
            ['Bayar gagal tapi dana terpotong?', 'Kirim bukti bayar ke email dukungan. Kalau paket tidak bisa diaktifkan, dananya dikembalikan.'],
            ['Bisa refund?', 'Bisa kalau transaksinya gagal atau tertagih dobel. Kalau paket sudah aktif, tidak ada refund.']],
        links: { privacy: 'Kebijakan Privasi', terms: 'Syarat & Ketentuan', refund: 'Kebijakan Refund' }
    },
    en: {
        other: 'id', nav: ['Features', 'Pricing', 'FAQ'],
        sub: 'Netra is a root-based network security app for Android. Monitor and protect your home network from your phone.',
        cta: 'Download APK', see: 'See features', root: 'Requires a rooted Android (Magisk, KernelSU, APatch, or others).',
        fTitle: 'Your whole network, one app',
        features: [
            ['LAN scan', 'Find every device on your Wi-Fi or Ethernet in under 1 second.*'],
            ['Shield', 'Spots attacks in real time, blocks them, and lets you know.'],
            ['Wi-Fi lock', 'Keeps unknown devices out, like a whitelist, with instant alerts.'],
            ['Kids traffic monitor', 'Log, block, or redirect gambling, adult, and other sites by your rules.'],
            ['Bandwidth limiter', 'Set your kid’s speed to 0, 25, 50, 75, or 100%.'],
            ['Port Check (Enterprise)', 'See which ports are open on your own LAN devices.'],
            ['Remote Access (Enterprise)', 'Manage a device remotely over your local network.']],
        note: '*Results depend on your device and network size.',
        cTitle: 'Stays cool all day',
        compat: 'Built to run 24/7 without heating up your phone. Dual stack (IPv4 and IPv6). For Android 8 to latest, tested on Android 11 (Magisk) and Android 16 (KernelSU).',
        pTitle: 'Pick your plan', pNote: 'Pay once per period. No auto-renewal. Choose and pay for your plan in the app.',
        periods: ['Month', 'Year'],
        plans: [['pro', 'Pro', ['$11.99', '$109.99'], 'Every feature except port checks and remote device access.'], ['enterprise', 'Enterprise', ['$69.99', '$629.99'], 'Everything in Pro, plus port checks and remote device access.']],
        buy: 'Purchase in the Netra app', qTitle: 'Common questions',
        faq: [
            ['Who is Netra for?', 'Network admins, families managing their home network, and companies managing their own network.'],
            ['Do I need root?', 'Yes. Netra needs root access via Magisk, KernelSU, APatch, or similar.'],
            ['Where can I use it?', 'Only on networks and devices you own, or have permission to manage.'],
            ['Can I monitor someone secretly?', 'No. People being monitored must be told. Workplaces need a written policy, and children are monitored by their parent or guardian.'],
            ['Pro or Enterprise?', 'Enterprise has everything in Pro, plus port checks and remote device access.'],
            ['Is my data sent to your servers?', 'Only Google account and license data. Scan results and monitoring logs stay on your phone.'],
            ['Will I be charged automatically?', 'No. When your plan ends, you choose whether to buy again.'],
            ['Payment failed but I was charged?', 'Email us your proof of payment. If the plan cannot be activated, you get your money back.'],
            ['Can I get a refund?', 'Yes for failed transactions or double charges. Once a plan is active, there are no refunds.']],
        links: { privacy: 'Privacy Policy', terms: 'Terms of Service', refund: 'Refund Policy' }
    }
};
export const GITHUB = 'https://github.com/naheeju';
export const TELEGRAM = 'https://t.me/NetraOfficial';
export const INSTAGRAM = 'https://instagram.com/naaheeju_';