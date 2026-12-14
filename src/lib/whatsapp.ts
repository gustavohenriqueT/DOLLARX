import { STORE_NAME, WHATSAPP_NUMBER } from "./config";
import { formatBRL } from "./money";
import type { BagLine, Fulfillment } from "./types";

export type OrderInfo = {
	customer: string;
	fulfillment: Fulfillment;
	note: string;
};

export const bagTotal = (lines: BagLine[]) =>
	lines.reduce((sum, line) => sum + line.price * line.qty, 0);

export const bagCount = (lines: BagLine[]) =>
	lines.reduce((sum, line) => sum + line.qty, 0);

export function buildOrderMessage(lines: BagLine[], info: OrderInfo) {
	const items = lines
		.map(
			(line) =>
				`${line.qty}x ${line.name}\n    Tam. ${line.size}, ${formatBRL(line.price)} cada, ${formatBRL(line.price * line.qty)}`,
		)
		.join("\n");

	const parts = [
		`*PEDIDO ${STORE_NAME.toUpperCase()}*`,
		`Cliente: ${info.customer.trim()}`,
		`Recebimento: ${info.fulfillment === "entrega" ? "Entrega" : "Retirar na loja"}`,
		"",
		"*Itens*",
		items,
		"",
		`*Total: ${formatBRL(bagTotal(lines))}*`,
	];

	if (info.note.trim()) {
		parts.push("", `Obs: ${info.note.trim()}`);
	}

	return parts.join("\n").replaceAll("\u00a0", " ");
}

export function whatsappUrl(message: string) {
	return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
