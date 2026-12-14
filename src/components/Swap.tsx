import type { ReactNode } from "react";

type Props = { showB: boolean; a: ReactNode; b: ReactNode };

/** Troca um conteúdo por outro com desfoque e mola, no mesmo lugar. */
export function Swap({ showB, a, b }: Props) {
	return (
		<span className="swap" data-b={showB || undefined}>
			<span className="swap-a" aria-hidden={showB}>
				{a}
			</span>
			<span className="swap-b" aria-hidden={!showB}>
				{b}
			</span>
		</span>
	);
}
