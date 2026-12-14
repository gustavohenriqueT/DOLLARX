import {
	createContext,
	type ReactNode,
	useCallback,
	useContext,
	useMemo,
	useRef,
	useState,
} from "react";

type ToastData = {
	id: number;
	text: string;
	action?: { label: string; run: () => void };
};

type ToastContextValue = {
	show: (toast: Omit<ToastData, "id">) => void;
	dismiss: () => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

/** Aviso curto depois de uma mudança, pra ela não passar batida. */
export function ToastProvider({ children }: { children: ReactNode }) {
	const [toast, setToast] = useState<ToastData | null>(null);
	const timer = useRef<number>(0);
	const counter = useRef(0);

	const show = useCallback((data: Omit<ToastData, "id">) => {
		window.clearTimeout(timer.current);
		counter.current += 1;
		setToast({ ...data, id: counter.current });
		timer.current = window.setTimeout(() => setToast(null), 4000);
	}, []);

	const dismiss = useCallback(() => {
		window.clearTimeout(timer.current);
		setToast(null);
	}, []);

	const value = useMemo(() => ({ show, dismiss }), [show, dismiss]);

	return (
		<ToastContext.Provider value={value}>
			{children}
			<div className="toast-region" role="status" aria-live="polite">
				{toast && (
					<div className="toast" key={toast.id}>
						<span>{toast.text}</span>
						{toast.action && (
							<button
								type="button"
								onClick={() => {
									toast.action?.run();
									setToast(null);
								}}
							>
								{toast.action.label}
							</button>
						)}
					</div>
				)}
			</div>
		</ToastContext.Provider>
	);
}

export function useToast() {
	const value = useContext(ToastContext);
	if (!value) throw new Error("useToast precisa estar dentro de ToastProvider");
	return value;
}
