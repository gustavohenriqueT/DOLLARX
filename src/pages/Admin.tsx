import { type FormEvent, useCallback, useEffect, useState } from "react";
import { Header } from "../components/Header";
import { Placeholder } from "../components/Placeholder";
import { ProductForm } from "../components/ProductForm";
import {
	deleteProduct,
	hasSession,
	isDemo,
	listProducts,
	setAvailable,
	signIn,
	signOut,
} from "../lib/data";
import { formatBRL } from "../lib/money";
import type { Product } from "../lib/types";

function Login({ onDone }: { onDone: () => void }) {
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [error, setError] = useState<string | null>(null);
	const [busy, setBusy] = useState(false);

	const submit = async (event: FormEvent) => {
		event.preventDefault();
		setBusy(true);
		setError(null);
		try {
			await signIn(email, password);
			onDone();
		} catch (caught) {
			setError(
				caught instanceof Error ? caught.message : "Não deu pra entrar.",
			);
			setBusy(false);
		}
	};

	return (
		<form className="login" onSubmit={submit}>
			<h1>Área do dono</h1>
			{isDemo && (
				<p className="demo-note">
					Modo demonstração: entre com qualquer e-mail e a senha demo.
				</p>
			)}
			<label className="field">
				<span>E-mail</span>
				<input
					type="email"
					value={email}
					onChange={(event) => setEmail(event.target.value)}
					autoComplete="username"
					required
				/>
			</label>
			<label className="field">
				<span>Senha</span>
				<input
					type="password"
					value={password}
					onChange={(event) => setPassword(event.target.value)}
					autoComplete="current-password"
					required
				/>
			</label>
			{error && (
				<p className="field-error" role="alert">
					{error}
				</p>
			)}
			<button type="submit" className="primary wide" disabled={busy}>
				{busy ? "Entrando..." : "Entrar"}
			</button>
		</form>
	);
}

function Dashboard({ onLogout }: { onLogout: () => void }) {
	const [products, setProducts] = useState<Product[] | null>(null);
	const [editing, setEditing] = useState<Product | "new" | null>(null);
	const [confirmId, setConfirmId] = useState<string | null>(null);
	const [error, setError] = useState<string | null>(null);
	const [flash, setFlash] = useState<{ id: string; tick: number } | null>(null);

	const reload = useCallback(async () => {
		try {
			setProducts(await listProducts());
			setError(null);
		} catch {
			setError("Não deu pra carregar os produtos.");
		}
	}, []);

	useEffect(() => {
		reload();
	}, [reload]);

	const mark = (id: string) =>
		setFlash((current) => ({ id, tick: (current?.tick ?? 0) + 1 }));

	// Muda na hora e só desfaz se o servidor recusar.
	const toggle = async (product: Product) => {
		const next = !product.available;
		setProducts(
			(list) =>
				list?.map((p) =>
					p.id === product.id ? { ...p, available: next } : p,
				) ?? list,
		);
		mark(product.id);
		try {
			await setAvailable(product.id, next);
		} catch {
			setProducts(
				(list) =>
					list?.map((p) =>
						p.id === product.id ? { ...p, available: product.available } : p,
					) ?? list,
			);
			setError("Não deu pra atualizar o produto. Voltei como estava.");
		}
	};

	const remove = async (id: string) => {
		try {
			await deleteProduct(id);
			setConfirmId(null);
			await reload();
		} catch {
			setError("Não deu pra excluir o produto.");
		}
	};

	return (
		<>
			<div className="admin-head">
				<h1>Produtos</h1>
				<div className="admin-actions">
					<button
						type="button"
						className="primary"
						onClick={() => setEditing("new")}
					>
						Novo produto
					</button>
					<button type="button" className="secondary" onClick={onLogout}>
						Sair
					</button>
				</div>
			</div>

			{isDemo && (
				<p className="demo-note">
					Modo demonstração: o que você mudar fica só neste navegador. Ligue o
					Supabase pra valer de verdade.
				</p>
			)}
			{error && (
				<p className="field-error" role="alert">
					{error}
				</p>
			)}
			{products === null && !error && (
				<ul
					className="admin-list"
					aria-busy="true"
					aria-label="Carregando produtos"
				>
					{[0, 1, 2].map((i) => (
						<li key={i} className="admin-row">
							<span className="skeleton admin-thumb" />
							<span className="skeleton skeleton-line" />
						</li>
					))}
				</ul>
			)}
			{products?.length === 0 && (
				<p className="notice">
					Nenhum produto ainda. Toque em Novo produto pra cadastrar o primeiro.
				</p>
			)}

			<ul className="admin-list">
				{products?.map((product) => (
					<li
						key={product.id}
						className="admin-row"
						data-flash={flash?.id === product.id ? flash.tick % 2 : undefined}
					>
						<div className="admin-thumb">
							{product.images[0] ? (
								<img src={product.images[0]} alt="" />
							) : (
								<Placeholder label={product.name} />
							)}
						</div>
						<div className="admin-info">
							<strong>{product.name}</strong>
							<span>
								{product.category}, {formatBRL(product.price)}
							</span>
							<span>Tamanhos: {product.sizes.join(", ")}</span>
						</div>
						<div className="admin-controls">
							<label className="switch">
								<input
									type="checkbox"
									checked={product.available}
									onChange={() => toggle(product)}
								/>
								<span>{product.available ? "Disponível" : "Esgotado"}</span>
							</label>
							<button
								type="button"
								className="secondary"
								onClick={() => setEditing(product)}
							>
								Editar
							</button>
							{confirmId === product.id ? (
								<span className="confirm">
									<button
										type="button"
										className="danger"
										onClick={() => remove(product.id)}
									>
										Excluir mesmo
									</button>
									<button
										type="button"
										className="link-button"
										onClick={() => setConfirmId(null)}
									>
										Cancelar
									</button>
								</span>
							) : (
								<button
									type="button"
									className="link-button"
									onClick={() => setConfirmId(product.id)}
								>
									Excluir
								</button>
							)}
						</div>
					</li>
				))}
			</ul>

			{editing && (
				<ProductForm
					product={editing === "new" ? null : editing}
					categories={[...new Set((products ?? []).map((p) => p.category))]}
					onClose={() => setEditing(null)}
					onSaved={() => {
						if (editing !== "new") mark(editing.id);
						setEditing(null);
						reload();
					}}
				/>
			)}
		</>
	);
}

export function Admin() {
	const [logged, setLogged] = useState<boolean | null>(null);

	useEffect(() => {
		hasSession().then(setLogged);
	}, []);

	return (
		<>
			<Header />
			<main className="admin">
				{logged === null ? (
					<p className="notice">Carregando...</p>
				) : logged ? (
					<Dashboard
						onLogout={async () => {
							await signOut();
							setLogged(false);
						}}
					/>
				) : (
					<Login onDone={() => setLogged(true)} />
				)}
			</main>
		</>
	);
}
