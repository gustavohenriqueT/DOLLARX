import {
	createContext,
	type ReactNode,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useState,
} from "react";
import type { BagLine, Product } from "./types";
import { bagCount, bagTotal } from "./whatsapp";

const STORAGE_KEY = "dollarx.bag";

type BagContextValue = {
	lines: BagLine[];
	count: number;
	total: number;
	add: (product: Product, size: string, qty: number) => void;
	adjust: (key: string, delta: number) => void;
	restore: (line: BagLine) => void;
	setQty: (key: string, qty: number) => void;
	remove: (key: string) => void;
	clear: () => void;
};

const BagContext = createContext<BagContextValue | null>(null);

function load(): BagLine[] {
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		return raw ? (JSON.parse(raw) as BagLine[]) : [];
	} catch {
		return [];
	}
}

export function BagProvider({ children }: { children: ReactNode }) {
	const [lines, setLines] = useState<BagLine[]>(load);

	useEffect(() => {
		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
		} catch {
			// sem armazenamento, a sacola vale só nesta visita
		}
	}, [lines]);

	const add = useCallback((product: Product, size: string, qty: number) => {
		const key = `${product.id}:${size}`;
		setLines((current) => {
			const found = current.find((line) => line.key === key);
			if (found) {
				return current.map((line) =>
					line.key === key ? { ...line, qty: line.qty + qty } : line,
				);
			}
			return [
				...current,
				{
					key,
					productId: product.id,
					name: product.name,
					image: product.images[0] ?? null,
					size,
					price: product.price,
					qty,
				},
			];
		});
	}, []);

	const adjust = useCallback((key: string, delta: number) => {
		setLines((current) =>
			current
				.map((line) =>
					line.key === key ? { ...line, qty: line.qty + delta } : line,
				)
				.filter((line) => line.qty > 0),
		);
	}, []);

	const restore = useCallback((line: BagLine) => {
		setLines((current) =>
			current.some((l) => l.key === line.key) ? current : [...current, line],
		);
	}, []);

	const setQty = useCallback((key: string, qty: number) => {
		setLines((current) =>
			qty <= 0
				? current.filter((line) => line.key !== key)
				: current.map((line) => (line.key === key ? { ...line, qty } : line)),
		);
	}, []);

	const remove = useCallback(
		(key: string) =>
			setLines((current) => current.filter((line) => line.key !== key)),
		[],
	);

	const clear = useCallback(() => setLines([]), []);

	const value = useMemo(
		() => ({
			lines,
			count: bagCount(lines),
			total: bagTotal(lines),
			add,
			adjust,
			restore,
			setQty,
			remove,
			clear,
		}),
		[lines, add, adjust, restore, setQty, remove, clear],
	);

	return <BagContext.Provider value={value}>{children}</BagContext.Provider>;
}

export function useBag() {
	const value = useContext(BagContext);
	if (!value) throw new Error("useBag precisa estar dentro de BagProvider");
	return value;
}
