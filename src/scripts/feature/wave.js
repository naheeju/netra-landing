// Wavy progress ala Material 3: tebal 4, amplitudo 3, panjang gelombang 36, celah 4
const still = matchMedia('(prefers-reduced-motion: reduce)');
export const drawWaves = (view) =>
	view.querySelectorAll('.fx-wave').forEach((svg) => {
		// kartu di luar layar gak perlu digambar
		const box = svg.closest('.fx-dev').getBoundingClientRect(),
			screen = view.getBoundingClientRect();
		if (box.bottom < screen.top || box.top > screen.bottom) return;
		const w = svg.clientWidth,
			end = Math.max(20, (w - 4) * svg.dataset.v),
			t = still.matches ? 0 : performance.now() / 1000;
		let d = '';
		for (let x = 2; x <= end; x++) d += `${d ? 'L' : 'M'}${x},${(7 + 3 * Math.sin((x / 36 - t) * 2 * Math.PI)).toFixed(2)}`;
		const [track, wave] = svg.querySelectorAll('path');
		wave.setAttribute('d', d);
		track.setAttribute('d', end + 8 < w - 2 ? `M${end + 8},7H${w - 2}` : '');
		svg.querySelector('circle').setAttribute('cx', w - 2);
	});
