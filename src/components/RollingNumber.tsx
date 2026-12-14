import { useEffect, useRef, useState } from "react";
import { reducedMotion } from "../lib/motion";

type Props = {
	value: number;
	format?: (value: number) => string;
	/** Se informado, o número sobe a partir daqui quando aparece. */
	from?: number;
	duration?: number;
};

/** Número que rola até o novo valor em vez de trocar de uma vez. */
export function RollingNumber({
	value,
	format = (n) => String(Math.round(n)),
	from,
	duration = 360,
}: Props) {
	const [shown, setShown] = useState(from ?? value);
	const current = useRef(from ?? value);

	useEffect(() => {
		if (reducedMotion() || current.current === value) {
			current.current = value;
			setShown(value);
			return;
		}
		const start = current.current;
		const t0 = performance.now();
		let frame = 0;
		const tick = (now: number) => {
			const t = Math.min(1, (now - t0) / duration);
			const eased = 1 - (1 - t) ** 3;
			current.current = start + (value - start) * eased;
			setShown(current.current);
			if (t < 1) frame = requestAnimationFrame(tick);
		};
		frame = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(frame);
	}, [value, duration]);

	return <span className="rolling">{format(shown)}</span>;
}
