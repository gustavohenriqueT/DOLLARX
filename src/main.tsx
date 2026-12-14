import "@fontsource-variable/archivo/wdth.css";
import "@fontsource/dm-mono/400.css";
import "@fontsource/dm-mono/500.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { BagProvider } from "./lib/bag";
import { ToastProvider } from "./lib/toast";
import { Admin } from "./pages/Admin";
import { Catalog } from "./pages/Catalog";
import "./theme.css";
import "./styles.css";

const root = document.getElementById("root");
if (!root) throw new Error("Elemento #root não encontrado");

createRoot(root).render(
	<StrictMode>
		<BagProvider>
			<ToastProvider>
				<BrowserRouter>
					<Routes>
						<Route path="/" element={<Catalog />} />
						<Route path="/admin" element={<Admin />} />
						<Route path="*" element={<Catalog />} />
					</Routes>
				</BrowserRouter>
			</ToastProvider>
		</BagProvider>
	</StrictMode>,
);
