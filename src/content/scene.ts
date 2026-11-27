import type { Device } from "../config/theme";

/** Position in fractions of the viewport, from its centre (y up). */
export interface Placement {
	x: number;
	y: number;
	scale?: number;
	/** Degrees. */
	rotate?: number;
	hidden?: boolean;
}

export type Responsive<T> = Record<Device, T>;

export interface ScribbleLine {
	text: string;
	/** Relative to the scribble's base font size. */
	size?: number;
}

export interface Scribble {
	id: string;
	lines: ScribbleLine[];
	/** Hand-drawn arrow after the last line, angle in degrees (0 = right, 90 = up). */
	arrow?: number;
	/** What clicking the scribble does. */
	action?: "cheer";
	placement: Responsive<Placement>;
}

export interface FigurePlacement {
	/** Centre, as a fraction of the viewport width from its centre. */
	x: number;
	/** Height relative to min(viewport width, height). */
	scale: number;
	/** Caps the width, as a fraction of the viewport width. */
	maxWidth?: number;
	/** Share of the figure's height that hangs below the bottom edge. */
	sink: number;
	/** Degrees. */
	rotate?: number;
}

/** The photo collage, standing on the bottom edge of the screen. */
export const figure = {
	placement: {
		desktop: { x: 0, scale: 0.97, maxWidth: 0.6, sink: 0.03 },
		tablet: { x: 0, scale: 0.95, maxWidth: 0.9, sink: 0.03 },
		mobile: { x: 0, scale: 1.4, maxWidth: 1.3, sink: 0.03 },
	} satisfies Responsive<FigurePlacement>,
	/** Where the figure goes while the details panel is open. */
	openPlacement: {
		desktop: { x: -0.32, scale: 0.72, maxWidth: 0.42, sink: 0.03, rotate: 3 },
		tablet: { x: 0, scale: 0.8, sink: 0.2 },
		mobile: { x: 0, scale: 1, sink: 0.3 },
	} satisfies Responsive<FigurePlacement>,
	/** Clicking the name throws the stickers all over the screen; they drift back over this many seconds. */
	scatterReturn: 3,
};

/** Base scribble font size, relative to min(viewport width, height). */
export const scribbleFontScale: Responsive<number> = {
	desktop: 0.075,
	tablet: 0.08,
	mobile: 0.11,
};

export const scribbles: Scribble[] = [
	{
		id: "name",
		lines: [
			{ text: "WHO AM I?", size: 0.4 },
			{ text: "VINI" },
			{ text: "GRIPPE" },
		],
		action: "cheer",
		placement: {
			desktop: { x: -0.32, y: 0.27, rotate: -5 },
			tablet: { x: -0.28, y: 0.32, scale: 0.85, rotate: -5 },
			mobile: { x: -0.2, y: 0.39, scale: 0.8, rotate: -5 },
		},
	},
	{
		id: "role",
		lines: [
			{ text: "(EX-CHEMICAL)", size: 0.4 },
			{ text: "SOFTWARE" },
			{ text: "ENGINEER" },
		],
		placement: {
			desktop: { x: 0.34, y: 0.29, scale: 0.85, rotate: 4 },
			tablet: { x: 0.28, y: 0.33, scale: 0.72, rotate: 4 },
			mobile: { x: 0.23, y: 0.31, scale: 0.62, rotate: 4 },
		},
	},
	{
		id: "me",
		lines: [{ text: "ME" }],
		arrow: 0,
		placement: {
			desktop: { x: -0.36, y: -0.04, scale: 0.55, rotate: -8 },
			tablet: { x: -0.17, y: -0.15, scale: 0.5, rotate: -8 },
			mobile: { x: -0.28, y: 0.17, scale: 0.45, rotate: -8 },
		},
	},
	{
		id: "location",
		lines: [{ text: "BASED IN", size: 0.6 }, { text: "DUBLIN" }],
		placement: {
			desktop: { x: -0.33, y: 0.1, scale: 0.5, rotate: 6 },
			tablet: { x: -0.33, y: 0.15, scale: 0.45, rotate: 6 },
			mobile: { x: -0.24, y: 0.26, scale: 0.42, rotate: 6 },
		},
	},
];

/** Copy for the DOM controls drawn over the scene. */
export const controls = {
	openSign: ["ABOUT", "& STUFF"],
	closeSign: ["CLOSE"],
	pressHint: "PRESS?",
	openLabel: "About me and stuff",
	closeLabel: "Close",
};
