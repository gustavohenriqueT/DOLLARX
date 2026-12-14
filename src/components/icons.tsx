const base = {
	viewBox: "0 0 24 24",
	fill: "none",
	stroke: "currentColor",
	strokeWidth: 2,
	strokeLinecap: "round",
	strokeLinejoin: "round",
} as const;

export const BagIcon = () => (
	<svg {...base} className="icon" aria-hidden="true">
		<path d="M6 8h12l1 12H5L6 8z" />
		<path d="M9 8V7a3 3 0 0 1 6 0v1" />
	</svg>
);

export const BagPlusIcon = () => (
	<svg {...base} className="icon" aria-hidden="true">
		<path d="M6 8h12l1 12H5L6 8z" />
		<path d="M9 8V7a3 3 0 0 1 6 0v1" />
		<path d="M12 12v5M9.5 14.5h5" />
	</svg>
);

export const CheckIcon = () => (
	<svg {...base} className="icon" aria-hidden="true">
		<path d="M5 12.5l4.5 4.5L19 7.5" />
	</svg>
);

export const CloseIcon = () => (
	<svg {...base} className="icon" aria-hidden="true">
		<path d="M5 5l14 14M19 5L5 19" />
	</svg>
);
