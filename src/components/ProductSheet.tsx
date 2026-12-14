import { useRef, useState } from "react";
import { useBag } from "../lib/bag";
import { formatBRL } from "../lib/money";
import { flyToBag } from "../lib/motion";
import { useToast } from "../lib/toast";
import type { Product } from "../lib/types";
import { useDialog } from "../lib/use-dialog";
import { useSheet } from "../lib/use-sheet";
import { BagPlusIcon, CheckIcon, CloseIcon } from "./icons";
import { Placeholder } from "./Placeholder";
import { Swap } from "./Swap";

type Props = {
	product: Product;
	origin: DOMRect | null;
	onClose: () => void;
};

export function ProductSheet({ product, origin, onClose }: Props) {
	const { add, adjust } = useBag();
	const toast = useToast();
	const closeRef = useRef<HTMLButtonElement>(null);
	const [size, setSize] = useState<string | null>(
		product.sizes.length === 1 ? product.sizes[0] : null,
	);
	const [qty, setQty] = useState(1);
	const [shake, setShake] = useState(0);
	const [done, setDone] = useState(false);

	const { panel, overlay, close, handleProps } = useSheet(origin, onClose);
	useDialog(true, close, closeRef);

	const submit = () => {
		if (done) return;
		if (!size) {
			setShake((n) => n + 1);
			return;
		}
		setDone(true);
		const chosen = size;
		const key = `${product.id}:${chosen}`;
		const photo = panel.current
			?.querySelector(".gallery")
			?.getBoundingClientRect();

		const land = () => {
			add(product, chosen, qty);
			toast.show({
				text: `${product.name}, tam. ${chosen}, está na sacola`,
				action: { label: "Desfazer", run: () => adjust(key, -qty) },
			});
		};

		if (photo) flyToBag(photo, product.name, product.images[0] ?? null, land);
		else land();
		window.setTimeout(close, 380);
	};

	return (
		<div className="overlay">
			<button
				ref={overlay}
				type="button"
				className="backdrop"
				tabIndex={-1}
				aria-label="Fechar"
				onClick={close}
			/>
			<div
				className="sheet"
				ref={panel}
				role="dialog"
				aria-modal="true"
				aria-label={product.name}
			>
				<button
					type="button"
					className="grab"
					aria-label="Fechar. Também dá pra arrastar pra baixo."
					onClick={close}
					{...handleProps}
				/>
				<button
					ref={closeRef}
					type="button"
					className="icon-button sheet-close"
					onClick={close}
					aria-label="Fechar"
				>
					<CloseIcon />
				</button>

				{/* biome-ignore lint/a11y/noNoninteractiveTabindex: região rolável precisa receber foco do teclado */}
				<section className="gallery" tabIndex={0} aria-label="Fotos do produto">
					{product.images.length > 0 ? (
						product.images.map((src) => (
							<img key={src} src={src} alt={product.name} />
						))
					) : (
						<Placeholder label={product.name} />
					)}
				</section>

				<div className="sheet-body">
					<p className="sheet-category">{product.category}</p>
					<h2>{product.name}</h2>
					<p className="sheet-price">{formatBRL(product.price)}</p>
					{product.description && (
						<p className="sheet-text">{product.description}</p>
					)}

					{product.available ? (
						<>
							<fieldset
								className="sizes"
								key={shake}
								data-missing={shake > 0 && !size ? "" : undefined}
							>
								<legend>
									{shake > 0 && !size ? "Escolha o tamanho" : "Tamanho"}
								</legend>
								{product.sizes.map((option) => (
									<label key={option} className="chip">
										<input
											type="radio"
											name="size"
											value={option}
											checked={size === option}
											onChange={() => setSize(option)}
										/>
										<span>{option}</span>
									</label>
								))}
							</fieldset>

							<div className="buy-bar">
								<fieldset className="stepper">
									<legend className="sr-only">Quantidade</legend>
									<button
										type="button"
										onClick={() => setQty((q) => Math.max(1, q - 1))}
										aria-label="Diminuir"
									>
										−
									</button>
									<output aria-live="polite">{qty}</output>
									<button
										type="button"
										onClick={() => setQty((q) => Math.min(20, q + 1))}
										aria-label="Aumentar"
									>
										+
									</button>
								</fieldset>
								<button
									type="button"
									className="primary add-button"
									data-done={done || undefined}
									onClick={submit}
								>
									<Swap showB={done} a={<BagPlusIcon />} b={<CheckIcon />} />
									<Swap showB={done} a="Colocar na sacola" b="Na sacola" />
								</button>
							</div>
						</>
					) : (
						<p className="sheet-soldout">
							Esse produto esgotou. Chama a loja no WhatsApp pra saber quando
							volta.
						</p>
					)}
				</div>
			</div>
		</div>
	);
}
