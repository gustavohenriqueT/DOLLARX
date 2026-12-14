type Props = { label: string };

/** Aparece no lugar da foto enquanto o produto não tem imagem. */
export function Placeholder({ label }: Props) {
	return (
		<div className="placeholder" role="img" aria-label={`Sem foto: ${label}`}>
			<span>{label.slice(0, 2)}</span>
		</div>
	);
}
