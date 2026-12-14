import { useEffect, useMemo, useState } from "react";
import { Bag } from "../components/Bag";
import { BagBar } from "../components/BagBar";
import { Header } from "../components/Header";
import { ProductCard } from "../components/ProductCard";
import { ProductSheet } from "../components/ProductSheet";
import { RollingNumber } from "../components/RollingNumber";
import { WHATSAPP_NUMBER } from "../lib/config";
import { listProducts } from "../lib/data";
import { useToast } from "../lib/toast";
import type { Product } from "../lib/types";

type State =
	| { status: "loading" }
	| { status: "error" }
	| { status: "ready"; products: Product[] };

const SKELETON_IDS = ["a", "b", "c", "d", "e", "f"];

type Opened = { product: Product; origin: DOMRect | null };

export function Catalog() {
	const [state, setState] = useState<State>({ status: "loading" });
	const [category, setCategory] = useState("Tudo");
	const [selected, setSelected] = useState<Opened | null>(null);
	const [bag, setBag] = useState<{ origin: DOMRect | null } | null>(null);
	const toast = useToast();

	// o aviso não fica por cima da sacola aberta
	const bagOpen = bag !== null;
	useEffect(() => {
		if (bagOpen) toast.dismiss();
	}, [bagOpen, toast]);

	useEffect(() => {
		let cancelled = false;
		listProducts()
			.then((products) => {
				if (!cancelled) setState({ status: "ready", products });
			})
			.catch(() => {
				if (!cancelled) setState({ status: "error" });
			});
		return () => {
			cancelled = true;
		};
	}, []);

	const products = state.status === "ready" ? state.products : [];

	const categories = useMemo(
		() => ["Tudo", ...new Set(products.map((p) => p.category))],
		[products],
	);

	const visible = useMemo(() => {
		const list =
			category === "Tudo"
				? products
				: products.filter((p) => p.category === category);
		// o que está disponível aparece primeiro
		return [...list].sort((a, b) => Number(b.available) - Number(a.available));
	}, [products, category]);

	// A peça nova mais recente ganha um cartão maior, pra ser a primeira coisa que o olho acha.
	const featuredId =
		category === "Tudo"
			? visible.find((p) => p.isNew && p.available)?.id
			: undefined;

	return (
		<>
			<Header
				title="Encosta na fonte."
				onOpenBag={(origin) => setBag({ origin })}
			/>

			<main>
				<p className="lead">
					Novidade toda semana. Escolha as peças, monte a sacola e mande o
					pedido direto pro WhatsApp da loja.
				</p>

				<nav className="rail" aria-label="Categorias">
					{categories.map((name) => (
						<button
							key={name}
							type="button"
							className="rail-item"
							aria-pressed={name === category}
							onClick={() => setCategory(name)}
						>
							{name}
						</button>
					))}
				</nav>

				{state.status === "ready" && (
					<p className="results" aria-live="polite">
						<RollingNumber value={visible.length} duration={300} />{" "}
						{visible.length === 1 ? "peça" : "peças"}
						{category !== "Tudo" && (
							<>
								{" em "}
								<strong>{category}</strong>
							</>
						)}
					</p>
				)}

				{state.status === "loading" && (
					<ul
						className="grid"
						aria-busy="true"
						aria-label="Carregando o catálogo"
					>
						{SKELETON_IDS.map((id) => (
							<li key={id} className="card skeleton-card">
								<span className="skeleton skeleton-photo" />
								<span className="skeleton skeleton-line" />
								<span className="skeleton skeleton-line short" />
							</li>
						))}
					</ul>
				)}
				{state.status === "error" && (
					<p className="notice" role="alert">
						Não deu pra carregar o catálogo. Confira a internet e tente de novo.
					</p>
				)}
				{state.status === "ready" && visible.length === 0 && (
					<p className="notice">
						Nada por aqui ainda. Volta em breve, chega novidade toda semana.
					</p>
				)}

				{state.status === "ready" && (
					<ul className="grid" key={category}>
						{visible.map((product, index) => (
							<ProductCard
								key={product.id}
								product={product}
								index={index}
								featured={product.id === featuredId}
								onOpen={(item, origin) =>
									setSelected({ product: item, origin })
								}
							/>
						))}
					</ul>
				)}
			</main>

			<footer className="footer">
				<p>
					Dollar X Moda Masculina. Lojas em Guaxupé e São José do Rio Pardo.
				</p>
				<p>
					<a href={`https://wa.me/${WHATSAPP_NUMBER}`}>Falar com a loja</a>{" "}
					<a href="https://www.instagram.com/dollarxmodamasculinacentro/">
						Instagram
					</a>{" "}
					<a href="/admin">Área do dono</a>
				</p>
			</footer>

			<BagBar
				visible={!selected && !bag}
				onOpen={(origin) => setBag({ origin })}
			/>

			{selected && (
				<ProductSheet
					product={selected.product}
					origin={selected.origin}
					onClose={() => setSelected(null)}
				/>
			)}
			{bag && <Bag origin={bag.origin} onClose={() => setBag(null)} />}
		</>
	);
}
