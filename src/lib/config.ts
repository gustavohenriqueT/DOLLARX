export const STORE_NAME = "Dollar X";

// Somente números, com DDI e DDD. Pode ser trocado no arquivo .env.
export const WHATSAPP_NUMBER =
	import.meta.env.VITE_WHATSAPP_NUMBER || "5535991498693";

export const DEFAULT_CATEGORIES = [
	"Kits",
	"Camisetas",
	"Dry fit",
	"Bermudas",
	"Calças",
	"Moletons e jaquetas",
	"Tênis",
	"Acessórios",
];

export const SIZE_PRESETS = {
	Roupas: ["P", "M", "G", "GG", "XG"],
	Numeração: ["36", "37", "38", "39", "40", "41", "42", "43", "44"],
	Único: ["Único"],
};
