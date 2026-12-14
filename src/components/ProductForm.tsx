import { type ChangeEvent, useRef, useState } from "react";
import { DEFAULT_CATEGORIES, SIZE_PRESETS } from "../lib/config";
import { saveProduct, uploadImage } from "../lib/data";
import type { Product, ProductInput } from "../lib/types";
import { useDialog } from "../lib/use-dialog";
import { useSheet } from "../lib/use-sheet";
import { CloseIcon } from "./icons";

type Props = {
	product: Product | null;
	categories: string[];
	onClose: () => void;
	onSaved: () => void;
};

const empty: ProductInput = {
	name: "",
	description: "",
	category: "",
	price: 0,
	sizes: [],
	images: [],
	available: true,
	isNew: true,
};

export function ProductForm({ product, categories, onClose, onSaved }: Props) {
	const closeRef = useRef<HTMLButtonElement>(null);
	const [form, setForm] = useState<ProductInput>(
		product
			? {
					name: product.name,
					description: product.description,
					category: product.category,
					price: product.price,
					sizes: product.sizes,
					images: product.images,
					available: product.available,
					isNew: product.isNew,
				}
			: empty,
	);
	const [priceText, setPriceText] = useState(
		product ? String(product.price).replace(".", ",") : "",
	);
	const [customSize, setCustomSize] = useState("");
	const [upload, setUpload] = useState<{ done: number; total: number } | null>(
		null,
	);
	const uploading = upload !== null;
	const [group, setGroup] = useState<keyof typeof SIZE_PRESETS>(() => {
		if (product?.sizes.includes("Único")) return "Único";
		if (product?.sizes.some((size) => /^\d+$/.test(size))) return "Numeração";
		return "Roupas";
	});
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const { panel, overlay, close, handleProps } = useSheet(null, onClose);
	useDialog(true, close, closeRef);

	const set = <K extends keyof ProductInput>(key: K, value: ProductInput[K]) =>
		setForm((current) => ({ ...current, [key]: value }));

	const toggleSize = (size: string) =>
		set(
			"sizes",
			form.sizes.includes(size)
				? form.sizes.filter((s) => s !== size)
				: [...form.sizes, size],
		);

	const addCustomSize = () => {
		const value = customSize.trim();
		if (value && !form.sizes.includes(value))
			set("sizes", [...form.sizes, value]);
		setCustomSize("");
	};

	const onFiles = async (event: ChangeEvent<HTMLInputElement>) => {
		const files = Array.from(event.target.files ?? []);
		event.target.value = "";
		if (files.length === 0) return;
		setUpload({ done: 0, total: files.length });
		setError(null);
		try {
			const urls = await Promise.all(
				files.map(async (file) => {
					const url = await uploadImage(file);
					setUpload((current) =>
						current ? { ...current, done: current.done + 1 } : current,
					);
					return url;
				}),
			);
			setForm((current) => ({
				...current,
				images: [...current.images, ...urls],
			}));
		} catch {
			setError("Não deu pra enviar a foto. Tente de novo.");
		} finally {
			setUpload(null);
		}
	};

	const makeCover = (index: number) =>
		set("images", [
			form.images[index],
			...form.images.filter((_, i) => i !== index),
		]);

	const removeImage = (index: number) =>
		set(
			"images",
			form.images.filter((_, i) => i !== index),
		);

	const submit = async () => {
		const price = Number(priceText.replace(/\./g, "").replace(",", "."));
		if (!form.name.trim()) return setError("Dê um nome pro produto.");
		if (!form.category.trim())
			return setError("Escolha ou digite a categoria.");
		if (!Number.isFinite(price) || price <= 0)
			return setError("Digite o preço, por exemplo 89,90.");
		if (form.sizes.length === 0)
			return setError("Marque pelo menos um tamanho.");

		setSaving(true);
		setError(null);
		try {
			await saveProduct(
				{
					...form,
					name: form.name.trim(),
					category: form.category.trim(),
					price,
				},
				product?.id,
			);
			onSaved();
		} catch {
			setError("Não deu pra salvar. Confira a internet e tente de novo.");
			setSaving(false);
		}
	};

	const pendingIds = upload
		? Array.from(
				{ length: upload.total - upload.done },
				(_, i) => upload.done + i,
			)
		: [];

	const allCategories = [...new Set([...DEFAULT_CATEGORIES, ...categories])];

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
				ref={panel}
				className="sheet form-sheet"
				role="dialog"
				aria-modal="true"
				aria-label={product ? "Editar produto" : "Novo produto"}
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

				<form
					className="sheet-body admin-form"
					onSubmit={(event) => {
						event.preventDefault();
						submit();
					}}
				>
					<h2>{product ? "Editar produto" : "Novo produto"}</h2>

					<label className="field">
						<span>Nome</span>
						<input
							value={form.name}
							onChange={(event) => set("name", event.target.value)}
							placeholder="Kit dry fit pesado"
						/>
					</label>

					<div className="field-pair">
						<label className="field">
							<span>Categoria</span>
							<input
								list="categories"
								value={form.category}
								onChange={(event) => {
									set("category", event.target.value);
									if (form.sizes.length === 0) {
										setGroup(
											/t[eê]nis/i.test(event.target.value)
												? "Numeração"
												: "Roupas",
										);
									}
								}}
							/>
							<datalist id="categories">
								{allCategories.map((name) => (
									<option key={name} value={name} />
								))}
							</datalist>
						</label>
						<label className="field">
							<span>Preço (R$)</span>
							<input
								inputMode="decimal"
								value={priceText}
								onChange={(event) => setPriceText(event.target.value)}
								placeholder="89,90"
							/>
						</label>
					</div>

					<label className="field">
						<span>Descrição (opcional)</span>
						<textarea
							rows={3}
							value={form.description}
							onChange={(event) => set("description", event.target.value)}
						/>
					</label>

					<fieldset className="sizes">
						<legend>Tamanhos disponíveis</legend>
						<div className="segmented groups">
							{(Object.keys(SIZE_PRESETS) as (keyof typeof SIZE_PRESETS)[]).map(
								(name) => (
									<label key={name}>
										<input
											type="radio"
											name="size-group"
											checked={group === name}
											onChange={() => setGroup(name)}
										/>
										<span>{name}</span>
									</label>
								),
							)}
						</div>
						<div className="size-group">
							{SIZE_PRESETS[group].map((size) => (
								<label key={size} className="chip">
									<input
										type="checkbox"
										checked={form.sizes.includes(size)}
										onChange={() => toggleSize(size)}
									/>
									<span>{size}</span>
								</label>
							))}
						</div>
						<p className="size-summary" aria-live="polite">
							{form.sizes.length > 0
								? `Marcados: ${form.sizes.join(", ")}`
								: "Nenhum tamanho marcado ainda."}
						</p>
						<div className="custom-size">
							<input
								value={customSize}
								onChange={(event) => setCustomSize(event.target.value)}
								onKeyDown={(event) => {
									if (event.key === "Enter") {
										event.preventDefault();
										addCustomSize();
									}
								}}
								placeholder="Outro tamanho"
								aria-label="Outro tamanho"
							/>
							<button
								type="button"
								className="secondary"
								onClick={addCustomSize}
							>
								Adicionar
							</button>
						</div>
					</fieldset>

					<fieldset className="photos">
						<legend>Fotos</legend>
						<ul className="photo-list">
							{form.images.map((src, index) => (
								<li key={src}>
									<img src={src} alt={`Foto ${index + 1}`} />
									<div className="photo-actions">
										{index === 0 ? (
											<span className="cover-tag">Capa</span>
										) : (
											<button
												type="button"
												className="link-button"
												onClick={() => makeCover(index)}
											>
												Usar de capa
											</button>
										)}
										<button
											type="button"
											className="link-button"
											onClick={() => removeImage(index)}
										>
											Tirar
										</button>
									</div>
								</li>
							))}
							{pendingIds.map((id) => (
								<li key={`up-${id}`} className="skeleton photo-pending" />
							))}
						</ul>
						{upload && (
							<div className="progress" role="status">
								<span>
									{`Reduzindo e enviando foto ${Math.min(upload.done + 1, upload.total)} de ${upload.total}`}
								</span>
								<span className="progress-bar">
									<span
										style={{
											width: `${Math.max(10, (upload.done / upload.total) * 100)}%`,
										}}
									/>
								</span>
							</div>
						)}
						<label className="secondary file-button">
							{uploading ? "Enviando..." : "Adicionar fotos"}
							<input
								type="file"
								accept="image/*"
								multiple
								onChange={onFiles}
								disabled={uploading}
							/>
						</label>
					</fieldset>

					<div className="switches">
						<label className="switch">
							<input
								type="checkbox"
								checked={form.available}
								onChange={(event) => set("available", event.target.checked)}
							/>
							<span>Disponível pra venda</span>
						</label>
						<label className="switch">
							<input
								type="checkbox"
								checked={form.isNew}
								onChange={(event) => set("isNew", event.target.checked)}
							/>
							<span>Marcar como novo</span>
						</label>
					</div>

					{error && (
						<p className="field-error" role="alert">
							{error}
						</p>
					)}

					<button
						type="submit"
						className="primary wide"
						disabled={saving || uploading}
					>
						{saving ? "Salvando..." : "Salvar produto"}
					</button>
				</form>
			</div>
		</div>
	);
}
