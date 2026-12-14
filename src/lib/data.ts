import { demoProducts } from "./demo-seed";
import { isDemo, supabase } from "./supabase";
import type { Product, ProductInput } from "./types";

type Row = {
	id: string;
	name: string;
	description: string | null;
	category: string;
	price: number | string;
	sizes: string[] | null;
	images: string[] | null;
	available: boolean;
	is_new: boolean;
	created_at: string;
};

const fromRow = (row: Row): Product => ({
	id: row.id,
	name: row.name,
	description: row.description ?? "",
	category: row.category,
	price: Number(row.price),
	sizes: row.sizes ?? [],
	images: row.images ?? [],
	available: row.available,
	isNew: row.is_new,
	createdAt: row.created_at,
});

const toRow = (input: ProductInput) => ({
	name: input.name,
	description: input.description,
	category: input.category,
	price: input.price,
	sizes: input.sizes,
	images: input.images,
	available: input.available,
	is_new: input.isNew,
});

// ---------- modo demonstração (navegador) ----------

const DEMO_KEY = "dollarx.demo.products";
const DEMO_AUTH = "dollarx.demo.auth";

function readDemo(): Product[] {
	try {
		const raw = localStorage.getItem(DEMO_KEY);
		if (raw) return JSON.parse(raw) as Product[];
	} catch {
		// segue para o seed
	}
	return demoProducts;
}

function writeDemo(products: Product[]) {
	try {
		localStorage.setItem(DEMO_KEY, JSON.stringify(products));
	} catch {
		// armazenamento cheio ou bloqueado, ignora
	}
}

const byNewest = (a: Product, b: Product) =>
	b.createdAt.localeCompare(a.createdAt);

// ---------- API usada pelas telas ----------

export async function listProducts(): Promise<Product[]> {
	if (!supabase) return readDemo().sort(byNewest);
	const { data, error } = await supabase
		.from("products")
		.select("*")
		.order("created_at", { ascending: false });
	if (error) throw error;
	return (data as Row[]).map(fromRow);
}

export async function saveProduct(
	input: ProductInput,
	id?: string,
): Promise<void> {
	if (!supabase) {
		const all = readDemo();
		if (id) {
			writeDemo(all.map((p) => (p.id === id ? { ...p, ...input } : p)));
		} else {
			writeDemo([
				{
					...input,
					id: crypto.randomUUID(),
					createdAt: new Date().toISOString(),
				},
				...all,
			]);
		}
		return;
	}
	const query = id
		? supabase.from("products").update(toRow(input)).eq("id", id)
		: supabase.from("products").insert(toRow(input));
	const { error } = await query;
	if (error) throw error;
}

export async function setAvailable(id: string, available: boolean) {
	if (!supabase) {
		writeDemo(readDemo().map((p) => (p.id === id ? { ...p, available } : p)));
		return;
	}
	const { error } = await supabase
		.from("products")
		.update({ available })
		.eq("id", id);
	if (error) throw error;
}

export async function deleteProduct(id: string) {
	if (!supabase) {
		writeDemo(readDemo().filter((p) => p.id !== id));
		return;
	}
	const { error } = await supabase.from("products").delete().eq("id", id);
	if (error) throw error;
}

/** Reduz a foto antes de enviar: fotos de celular chegam a 5 MB ou mais. */
async function shrinkImage(file: File, maxSide = 1400): Promise<Blob> {
	const bitmap = await createImageBitmap(file);
	const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
	const canvas = document.createElement("canvas");
	canvas.width = Math.round(bitmap.width * scale);
	canvas.height = Math.round(bitmap.height * scale);
	canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
	return new Promise((resolve, reject) =>
		canvas.toBlob(
			(blob) => (blob ? resolve(blob) : reject(new Error("Foto inválida"))),
			"image/jpeg",
			0.82,
		),
	);
}

function blobToDataUrl(blob: Blob): Promise<string> {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => resolve(reader.result as string);
		reader.onerror = () => reject(reader.error);
		reader.readAsDataURL(blob);
	});
}

export async function uploadImage(file: File): Promise<string> {
	const blob = await shrinkImage(file);
	if (!supabase) return blobToDataUrl(blob);
	const path = `${crypto.randomUUID()}.jpg`;
	const { error } = await supabase.storage
		.from("product-images")
		.upload(path, blob, {
			contentType: "image/jpeg",
			cacheControl: "31536000",
		});
	if (error) throw error;
	return supabase.storage.from("product-images").getPublicUrl(path).data
		.publicUrl;
}

// ---------- login do dono ----------

export async function hasSession(): Promise<boolean> {
	if (!supabase) return localStorage.getItem(DEMO_AUTH) === "1";
	const { data } = await supabase.auth.getSession();
	return data.session !== null;
}

export async function signIn(email: string, password: string) {
	if (!supabase) {
		if (password !== "demo")
			throw new Error("No modo demonstração a senha é demo.");
		localStorage.setItem(DEMO_AUTH, "1");
		return;
	}
	const { error } = await supabase.auth.signInWithPassword({ email, password });
	if (error) throw new Error("E-mail ou senha incorretos.");
}

export async function signOut() {
	if (!supabase) {
		localStorage.removeItem(DEMO_AUTH);
		return;
	}
	await supabase.auth.signOut();
}

export { isDemo };
