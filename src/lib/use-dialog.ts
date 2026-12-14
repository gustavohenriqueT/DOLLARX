import { type RefObject, useEffect, useRef } from "react";

/** Fecha com Esc, escurece levemente o fundo e devolve o foco ao fechar. */
export function useDialog(
	open: boolean,
	onClose: () => void,
	firstFocus: RefObject<HTMLElement | null>,
) {
	const onCloseRef = useRef(onClose);
	onCloseRef.current = onClose;

	useEffect(() => {
		if (!open) return;
		const previous = document.activeElement as HTMLElement | null;
		const overflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		document.body.dataset.dialog = "open";
		firstFocus.current?.focus({ preventScroll: true });

		const onKey = (event: KeyboardEvent) => {
			if (event.key === "Escape") onCloseRef.current();
		};
		window.addEventListener("keydown", onKey);

		return () => {
			window.removeEventListener("keydown", onKey);
			document.body.style.overflow = overflow;
			delete document.body.dataset.dialog;
			previous?.focus({ preventScroll: true });
		};
	}, [open, firstFocus]);
}
