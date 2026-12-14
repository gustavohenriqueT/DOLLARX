import { type PointerEvent, useCallback, useLayoutEffect, useRef } from "react";
import { originFrames, reducedMotion, SPRING, slideFrames } from "./motion";

const OPEN_MS = 620;
// painéis grandes passam só um pouco do ponto, senão estouram a borda da tela
const PANEL_SPRING = "cubic-bezier(0.22, 0.61, 0.36, 1)";

type Drag = { y0: number; last: number; t: number; v: number; dy: number };

/**
 * Movimento de janela: cresce a partir da origem, fecha voltando pra ela, pode ser
 * interrompida no meio e, no celular, arrastada pra baixo e arremessada.
 */
export function useSheet(origin: DOMRect | null, onClose: () => void) {
	const panel = useRef<HTMLDivElement>(null);
	const overlay = useRef<HTMLButtonElement>(null);
	const openAnim = useRef<Animation | null>(null);
	const closing = useRef(false);
	const drag = useRef<Drag | null>(null);
	const onCloseRef = useRef(onClose);
	onCloseRef.current = onClose;

	// biome-ignore lint/correctness/useExhaustiveDependencies: roda só quando a janela abre
	useLayoutEffect(() => {
		const el = panel.current;
		const bg = overlay.current;
		if (!el || !bg || reducedMotion()) return;
		closing.current = false;

		const fade = bg.animate([{ opacity: 0 }, { opacity: 1 }], {
			duration: 420,
			easing: "ease-out",
		});
		const frames = origin
			? originFrames(el.getBoundingClientRect(), origin)
			: slideFrames();
		const anim = el.animate(frames, {
			duration: OPEN_MS,
			easing: PANEL_SPRING,
			fill: "both",
		});
		openAnim.current = anim;

		return () => {
			fade.cancel();
			anim.cancel();
			openAnim.current = null;
		};
	}, []);

	const close = useCallback(() => {
		if (closing.current) return;
		closing.current = true;
		const el = panel.current;
		const bg = overlay.current;
		const done = () => onCloseRef.current();
		if (!el || !bg || reducedMotion()) return done();

		bg.animate([{ opacity: 1 }, { opacity: 0 }], {
			duration: 220,
			fill: "forwards",
		});

		const anim = openAnim.current;
		if (anim) {
			// volta de onde estiver, mesmo no meio da abertura
			anim.updatePlaybackRate(-1.5);
			anim.finished.then(done).catch(() => undefined);
			return;
		}
		el.animate(
			[
				{ transform: "none", opacity: 1 },
				{ transform: "translateY(48px)", opacity: 0 },
			],
			{ duration: 220, easing: "ease-in", fill: "forwards" },
		)
			.finished.then(done)
			.catch(() => undefined);
	}, []);

	const handleProps = {
		onPointerDown(event: PointerEvent<HTMLButtonElement>) {
			if (event.pointerType === "mouse") return;
			event.currentTarget.setPointerCapture(event.pointerId);
			drag.current = {
				y0: event.clientY,
				last: event.clientY,
				t: performance.now(),
				v: 0,
				dy: 0,
			};
			openAnim.current?.cancel();
			openAnim.current = null;
		},
		onPointerMove(event: PointerEvent<HTMLButtonElement>) {
			const d = drag.current;
			const el = panel.current;
			const bg = overlay.current;
			if (!d || !el || !bg) return;
			const now = performance.now();
			d.v = (event.clientY - d.last) / Math.max(1, now - d.t);
			d.last = event.clientY;
			d.t = now;
			d.dy = Math.max(0, event.clientY - d.y0);
			el.style.transform = `translateY(${d.dy}px)`;
			bg.style.opacity = String(1 - Math.min(1, d.dy / 420) * 0.85);
		},
		onPointerUp() {
			const d = drag.current;
			const el = panel.current;
			const bg = overlay.current;
			drag.current = null;
			if (!d || !el || !bg || d.dy === 0) return;

			if (d.dy > 140 || d.v > 0.5) {
				// arremesso: sai com a velocidade do dedo
				closing.current = true;
				const rest = window.innerHeight - d.dy;
				const ms = Math.max(140, Math.min(300, rest / Math.max(d.v, 1.2)));
				bg.animate([{ opacity: bg.style.opacity || "1" }, { opacity: 0 }], {
					duration: ms,
					fill: "forwards",
				});
				el.animate(
					[
						{ transform: `translateY(${d.dy}px)` },
						{ transform: `translateY(${window.innerHeight}px)` },
					],
					{
						duration: ms,
						easing: "cubic-bezier(0.3, 0, 1, 1)",
						fill: "forwards",
					},
				).finished.then(() => onCloseRef.current());
				return;
			}

			// volta com elástico
			el.animate(
				[
					{ transform: `translateY(${d.dy}px)` },
					{ transform: "translateY(0)" },
				],
				{ duration: 520, easing: SPRING },
			).finished.then(() => {
				el.style.transform = "";
				bg.style.opacity = "";
			});
			el.style.transform = "";
			bg.style.opacity = "";
		},
		onPointerCancel() {
			drag.current = null;
		},
	};

	return { panel, overlay, close, handleProps };
}
