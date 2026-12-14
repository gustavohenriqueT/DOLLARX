import { type CSSProperties, useRef, useState } from "react";
import { useBag } from "../lib/bag";
import { formatBRL } from "../lib/money";
import { useToast } from "../lib/toast";
import type { Fulfillment } from "../lib/types";
import { useDialog } from "../lib/use-dialog";
import { useSheet } from "../lib/use-sheet";
import { buildOrderMessage, whatsappUrl } from "../lib/whatsapp";
import { CheckIcon, CloseIcon } from "./icons";
import { RollingNumber } from "./RollingNumber";

type Props = { origin: DOMRect | null; onClose: () => void };

export function Bag({ origin, onClose }: Props) {
	const { lines, total, setQty, remove, restore, clear } = useBag();
	const toast = useToast();
	const closeRef = useRef<HTMLButtonElement>(null);
	const [customer, setCustomer] = useState("");
	const [fulfillment, setFulfillment] = useState<Fulfillment>("retirada");
	const [note, setNote] = useState("");
	const [noteOpen, setNoteOpen] = useState(false);
	const [nameError, setNameError] = useState(false);
	const [sent, setSent] = useState(false);

	const { panel, overlay, close, handleProps } = useSheet(origin, onClose);
	useDialog(true, close, closeRef);

	const send = () => {
		if (!customer.trim()) {
			setNameError(true);
			return;
		}
		const message = buildOrderMessage(lines, { customer, fulfillment, note });
		window.open(whatsappUrl(message), "_blank", "noopener");
		setSent(true);
	};

	const removeLine = (key: string) => {
		const line = lines.find((l) => l.key === key);
		if (!line) return;
		remove(key);
		toast.show({
			text: `${line.name} saiu da sacola`,
			action: { label: "Desfazer", run: () => restore(line) },
		});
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
			<aside
				className="bag"
				ref={panel}
				role="dialog"
				aria-modal="true"
				aria-label="Sua sacola"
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
					className="icon-button bag-close"
					onClick={close}
					aria-label="Fechar sacola"
				>
					<CloseIcon />
				</button>

				{lines.length === 0 ? (
					<div className="bag-empty">
						<h2>Sacola vazia</h2>
						<p>
							Escolha uma peça no catálogo e o tamanho dela pra começar o
							pedido.
						</p>
						<button type="button" className="primary" onClick={close}>
							Ver o catálogo
						</button>
					</div>
				) : (
					<>
						<div className="receipt" data-sent={sent || undefined}>
							<h2 className="receipt-title">Comanda Dollar X</h2>
							<ul className="receipt-lines">
								{lines.map((line, index) => (
									<li
										key={line.key}
										style={{ "--i": Math.min(index, 6) } as CSSProperties}
									>
										<div className="receipt-item">
											<span className="receipt-name">{line.name}</span>
											<span>Tam. {line.size}</span>
										</div>
										<div className="receipt-row">
											<fieldset className="stepper small">
												<legend className="sr-only">{`Quantidade de ${line.name}`}</legend>
												<button
													type="button"
													onClick={() => setQty(line.key, line.qty - 1)}
													aria-label="Diminuir"
												>
													−
												</button>
												<output>{line.qty}</output>
												<button
													type="button"
													onClick={() => setQty(line.key, line.qty + 1)}
													aria-label="Aumentar"
												>
													+
												</button>
											</fieldset>
											<span className="receipt-sum">
												<RollingNumber
													value={line.price * line.qty}
													format={formatBRL}
													duration={260}
												/>
											</span>
											<button
												type="button"
												className="link-button"
												onClick={() => removeLine(line.key)}
											>
												Tirar
											</button>
										</div>
									</li>
								))}
							</ul>
							<p className="receipt-total">
								<span>Total</span>
								<span>
									<RollingNumber value={total} from={0} format={formatBRL} />
								</span>
							</p>
							{sent && (
								<div className="stamp" aria-hidden="true">
									<CheckIcon />
									<span>Pedido enviado</span>
								</div>
							)}
						</div>

						<form
							className="order-form"
							onSubmit={(event) => {
								event.preventDefault();
								send();
							}}
						>
							<label className="field">
								<span>Seu nome</span>
								<input
									value={customer}
									onChange={(event) => {
										setCustomer(event.target.value);
										setNameError(false);
									}}
									autoComplete="given-name"
									aria-invalid={nameError}
									aria-describedby={nameError ? "name-error" : undefined}
								/>
								{nameError && (
									<span id="name-error" className="field-error">
										Digite seu nome pra loja saber quem é.
									</span>
								)}
							</label>

							<fieldset className="segmented">
								<legend>Como quer receber</legend>
								<label>
									<input
										type="radio"
										name="fulfillment"
										checked={fulfillment === "retirada"}
										onChange={() => setFulfillment("retirada")}
									/>
									<span>Retirar na loja</span>
								</label>
								<label>
									<input
										type="radio"
										name="fulfillment"
										checked={fulfillment === "entrega"}
										onChange={() => setFulfillment("entrega")}
									/>
									<span>Entrega</span>
								</label>
							</fieldset>

							{noteOpen ? (
								<label className="field">
									<span>Observação</span>
									<textarea
										rows={2}
										value={note}
										onChange={(event) => setNote(event.target.value)}
										placeholder="Endereço, cor preferida, horário..."
									/>
								</label>
							) : (
								<button
									type="button"
									className="link-button start"
									onClick={() => setNoteOpen(true)}
								>
									Adicionar observação
								</button>
							)}

							<button
								type="submit"
								className="primary wide"
								data-done={sent || undefined}
							>
								{sent
									? "Abrir o WhatsApp de novo"
									: "Enviar pedido no WhatsApp"}
							</button>
							{sent && (
								<p className="sent" role="status">
									O WhatsApp abriu com o pedido pronto. É só apertar enviar lá.
								</p>
							)}
							<button
								type="button"
								className="link-button center"
								onClick={clear}
							>
								Esvaziar sacola
							</button>
						</form>
					</>
				)}
			</aside>
		</div>
	);
}
