/** Desaceleração longa e suave, sem ultrapassar o ponto final. */
export const SPRING = "cubic-bezier(0.25, 0.46, 0.45, 0.94)";

export const reducedMotion = () =>
	window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Quadros para o painel crescer a partir de onde o toque começou (o cartão ou a barra
 * da sacola). Mistura deslocamento, escala e uma máscara que vai revelando o conteúdo.
 */
export function originFrames(panel: DOMRect, origin: DOMRect): Keyframe[] {
	const scale = Math.max(0.12, origin.width / panel.width);
	const fromBottom = origin.top + origin.height / 2 > window.innerHeight / 2;
	const tx = origin.left - panel.left;

	const start = fromBottom
		? {
				transformOrigin: "0 100%",
				transform: `translate(${tx}px, ${origin.bottom - panel.bottom}px) scale(${scale})`,
				clipPath: `inset(${Math.max(0, panel.height - origin.height / scale)}px 0px 0px 0px round ${12 / scale}px)`,
			}
		: {
				transformOrigin: "0 0",
				transform: `translate(${tx}px, ${origin.top - panel.top}px) scale(${scale})`,
				clipPath: `inset(0px 0px ${Math.max(0, panel.height - origin.height / scale)}px 0px round ${12 / scale}px)`,
			};

	return [
		start,
		{
			transformOrigin: start.transformOrigin,
			transform: "translate(0px, 0px) scale(1)",
			clipPath: "inset(0px 0px 0px 0px round 0px)",
		},
	];
}

export const slideFrames = (): Keyframe[] => [
	{ transform: "translateY(48px)", opacity: 0 },
	{ transform: "translateY(0)", opacity: 1 },
];

/** Acha o alvo da sacola que está visível agora (a barra de baixo ou o botão do topo). */
function bagTarget(): HTMLElement | null {
	const targets = Array.from(
		document.querySelectorAll<HTMLElement>("[data-bag-target]"),
	);
	return (
		targets.find((el) => {
			const r = el.getBoundingClientRect();
			return (
				r.width > 0 &&
				r.bottom > 0 &&
				r.top < window.innerHeight &&
				!el.closest("[inert]")
			);
		}) ?? null
	);
}

/**
 * Arremessa uma miniatura da peça até a sacola. Começa com um agachadinho
 * (antecipação), estica no meio do voo e esmaga na chegada.
 */
export function flyToBag(
	from: DOMRect,
	label: string,
	image: string | null,
	onLand: () => void,
) {
	const target = bagTarget();
	if (!target || reducedMotion()) {
		onLand();
		return;
	}

	const end = target.getBoundingClientRect();
	const x0 = from.left + from.width / 2;
	const y0 = from.top + Math.min(from.height / 2, 160);
	const x1 = end.left + end.width / 2;
	const y1 = end.top + end.height / 2;
	const xm = (x0 + x1) / 2;
	const ym = Math.min(y0, y1) - 90;

	const token = document.createElement("div");
	token.className = "fly-token";
	token.setAttribute("aria-hidden", "true");
	if (image) {
		const img = document.createElement("img");
		img.src = image;
		img.alt = "";
		token.append(img);
	} else {
		token.textContent = label.slice(0, 2);
	}
	document.body.append(token);

	const at = (x: number, y: number, sx: number, sy: number) =>
		`translate(${x}px, ${y}px) scale(${sx}, ${sy})`;

	const flight = token.animate(
		[
			{ transform: at(x0, y0, 1, 1), offset: 0, easing: "ease-out" },
			{
				transform: at(x0, y0 + 8, 1.12, 0.86),
				offset: 0.14,
				easing: "ease-in",
			},
			{ transform: at(xm, ym, 0.82, 1.18), offset: 0.52, easing: "ease-in" },
			{ transform: at(x1, y1, 0.28, 0.28), opacity: 0.7, offset: 1 },
		],
		{ duration: 700, fill: "forwards" },
	);

	flight.finished
		.then(() => {
			token.remove();
			onLand();
		})
		.catch(() => token.remove());
}
