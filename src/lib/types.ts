export type Product = {
	id: string;
	name: string;
	description: string;
	category: string;
	price: number;
	sizes: string[];
	images: string[];
	available: boolean;
	isNew: boolean;
	createdAt: string;
};

export type ProductInput = Omit<Product, "id" | "createdAt">;

export type BagLine = {
	key: string;
	productId: string;
	name: string;
	image: string | null;
	size: string;
	price: number;
	qty: number;
};

export type Fulfillment = "retirada" | "entrega";
