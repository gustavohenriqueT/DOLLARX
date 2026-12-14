import type { CSSProperties } from "react";
import { formatBRL } from "../lib/money";
import type { Product } from "../lib/types";
import { Placeholder } from "./Placeholder";

type Props = {
	product: Product;
	index: number;
	featured: boolean;
	onOpen: (product: Product, origin: DOMRect) => void;
};

/** Baixa as fotos antes do toque terminar, pra janela já abrir com imagem. */
function preload(product: Product) {
	for (const src of product.images) {
		const img = new Image();
		img.src = src;
	}
}

export function ProductCard({ product, index, featured, onOpen }: Props) {
	const cover = product.images[0];
	return (
		<li
			className="card"
			style={{ "--i": Math.min(index, 8) } as CSSProperties}
			data-featured={featured || undefined}
			data-sold-out={!product.available || undefined}
		>
			<button
				type="button"
				className="card-button"
				onPointerEnter={() => preload(product)}
				onTouchStart={() => preload(product)}
				onClick={(event) => {
					const photo = event.currentTarget.querySelector(".card-photo");
					onOpen(
						product,
						(photo ?? event.currentTarget).getBoundingClientRect(),
					);
				}}
			>
				<span className="card-photo">
					{cover ? (
						<img src={cover} alt="" loading="lazy" />
					) : (
						<Placeholder label={product.name} />
					)}
					{product.isNew && product.available && (
						<span className="sticker">Novo</span>
					)}
					{!product.available && <span className="soldout">Esgotado</span>}
				</span>
				<span className="card-name">{product.name}</span>
				<span className="card-price">{formatBRL(product.price)}</span>
			</button>
		</li>
	);
}
