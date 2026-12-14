import { type MouseEvent, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useBag } from "../lib/bag";
import { BagIcon } from "./icons";
import { RollingNumber } from "./RollingNumber";

type Props = {
	title?: string;
	onOpenBag?: (origin: DOMRect) => void;
};

const SHRINK_DISTANCE = 160;

export function Header({ title, onOpenBag }: Props) {
	const ref = useRef<HTMLElement>(null);
	const { count } = useBag();

	// O menu e o título grande encolhem juntos conforme a página rola.
	useEffect(() => {
		const el = ref.current;
		if (!el) return;
		let frame = 0;
		const update = () => {
			frame = 0;
			const p = Math.min(1, window.scrollY / SHRINK_DISTANCE);
			el.style.setProperty("--p", p.toFixed(3));
		};
		const onScroll = () => {
			if (!frame) frame = requestAnimationFrame(update);
		};
		update();
		window.addEventListener("scroll", onScroll, { passive: true });
		return () => {
			window.removeEventListener("scroll", onScroll);
			cancelAnimationFrame(frame);
		};
	}, []);

	const open = (event: MouseEvent<HTMLButtonElement>) =>
		onOpenBag?.(event.currentTarget.getBoundingClientRect());

	return (
		<header className="topbar" ref={ref} data-title={title ? "" : undefined}>
			<div className="topbar-inner">
				<div className="topbar-row">
					<Link to="/" className="brand" aria-label="Dollar X, página inicial">
						<img src="/logo.png" alt="" width="44" height="44" />
						<span>Dollar X</span>
					</Link>
					{onOpenBag && (
						<button
							type="button"
							className="bag-button"
							data-bag-target
							onClick={open}
							aria-label={`Sacola, ${count} itens`}
						>
							<span className="bag-icon" key={count}>
								<BagIcon />
							</span>
							<span className="bag-count" aria-hidden="true">
								<RollingNumber value={count} duration={260} />
							</span>
						</button>
					)}
				</div>
				{title && (
					<h1 className="topbar-title">
						<span>{title}</span>
					</h1>
				)}
			</div>
		</header>
	);
}
