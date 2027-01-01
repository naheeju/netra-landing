// Latar wireframe: bola (kartu perangkat) dan jaring titik (kartu jaringan)
export const mesh = (pts, links) => `<svg class="mesh" viewBox="-60 -60 120 120" preserveAspectRatio="xMidYMid meet"><path d="${links.map(([a, b]) => `M${pts[a]}L${pts[b]}`).join('')}"/>${pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.1"/>`).join('')}</svg>`;
export const globe = (() => {
	const pts = [],
		links = [],
		n = 10;
	[-65, -40, -10, 25, 55, 75].forEach((lat, r) => {
		for (let i = 0; i < n; i++) {
			const a = (lat * Math.PI) / 180,
				o = (i / n) * 2 * Math.PI + 0.3;
			const x = Math.cos(a) * Math.sin(o),
				y = Math.sin(a),
				z = Math.cos(a) * Math.cos(o);
			pts.push([(x * 56).toFixed(1), ((y * 0.94 + z * 0.34) * 56).toFixed(1)]);
			const k = r * n + i;
			links.push([k, r * n + ((i + 1) % n)]);
			if (r) links.push([k, k - n]);
		}
	});
	return mesh(pts, links);
})();
export const plexus = mesh(
	[
		[-55, -20],
		[-20, -48],
		[-12, -8],
		[-38, 22],
		[8, 12],
		[18, -30],
		[40, -52],
		[46, -6],
		[22, 44],
		[56, 26],
	],
	[
		[0, 2],
		[0, 3],
		[1, 2],
		[1, 5],
		[2, 3],
		[2, 4],
		[2, 5],
		[3, 4],
		[4, 5],
		[4, 7],
		[4, 8],
		[5, 6],
		[5, 7],
		[6, 7],
		[7, 9],
		[8, 9],
		[4, 9],
	],
);
// Device names are user input and end up in innerHTML
