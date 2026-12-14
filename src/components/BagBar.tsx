import type { MouseEvent } from "react";
import { useBag } from "../lib/bag";
import { formatBRL } from "../lib/money";
import { BagIcon } from "./icons";
import { RollingNumber } from "./RollingNumber";

type Props = { visible: boolean; onOpen: (origin: DOMRect) => void };

/** Barra grande na parte de baixo, onde o polegar alcança fácil. */
export function BagBar({ visible, onOpen }: Props) {
	const { count, total } = useBag();
	const show = visible && count > 0;
	return (
		<div
			className="bag-bar-wrap"
			data-visible={show || undefined}
			inert={!show}
		>
			<button
				type="button"
				className="bag-bar"
				data-bag-target
				onClick={(event: MouseEvent<HTMLButtonElement>) =>
					onOpen(event.currentTarget.getBoundingClientRect())
				}
			>
				<span className="bag-bar-left">
					<BagIcon />
					Ver sacola
					<span className="bag-bar-count">
						<RollingNumber value={count} duration={260} />
					</span>
				</span>
				<span className="bag-bar-total">
					<RollingNumber value={total} format={formatBRL} />
				</span>
			</button>
		</div>
	);
}
