const width = 1080;
const height = 720;
const dotRadius = 16;
const dotPitch = dotRadius * 2 + 6;
const columns = 29;
const rows = 19;
const originX = (width - (columns - 1) * dotPitch) / 2;
const originY = (height - (rows - 1) * dotPitch) / 2;
const generations = 4;
const seedDensity = 0.35;
const backgroundColor = "#eee";
const dotColor = "#808080";

type Grid = boolean[][];

function hashSlug(slug: string) {
	let hash = 0x811c9dc5;
	for (let index = 0; index < slug.length; index++) {
		hash = Math.imul(hash ^ slug.charCodeAt(index), 0x01000193);
	}
	return hash;
}

function seededRandom(seed: number) {
	let state = seed;
	return () => {
		state = (state + 0x6d2b79f5) | 0;
		let value = Math.imul(state ^ (state >>> 15), 1 | state);
		value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
		return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
	};
}

function step(grid: Grid): Grid {
	return grid.map((cells, row) =>
		cells.map((alive, column) => {
			let neighbours = 0;
			for (let rowOffset = -1; rowOffset <= 1; rowOffset++) {
				for (let columnOffset = -1; columnOffset <= 1; columnOffset++) {
					if (rowOffset === 0 && columnOffset === 0) continue;
					const neighbourRow = (row + rowOffset + rows) % rows;
					const neighbourColumn = (column + columnOffset + columns) % columns;
					if (grid[neighbourRow][neighbourColumn]) neighbours++;
				}
			}

			return neighbours === 3 || (alive && neighbours === 2);
		}),
	);
}

function simulate(slug: string): Grid {
	const random = seededRandom(hashSlug(slug));
	let grid = Array.from({ length: rows }, () =>
		Array.from({ length: columns }, () => random() < seedDensity),
	);
	for (let generation = 0; generation < generations; generation++) {
		grid = step(grid);
	}
	return grid;
}

function circle(column: number, row: number) {
	const cx = originX + column * dotPitch;
	const cy = originY + row * dotPitch;
	return `<circle cx="${cx}" cy="${cy}" r="${dotRadius}"/>`;
}

export function generatedFeatureImage(slug: string) {
	const aliveCircles = simulate(slug).flatMap((cells, row) =>
		cells.flatMap((alive, column) => (alive ? [circle(column, row)] : [])),
	);

	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
<rect width="${width}" height="${height}" fill="${backgroundColor}"/>
<g fill="${dotColor}">${aliveCircles.join("")}</g>
</svg>`;

	return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
