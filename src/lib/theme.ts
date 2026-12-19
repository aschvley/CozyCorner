export const HQ_THEME_STORAGE_KEY = "hq_theme";
export const DEFAULT_THEME_ID = "pastel-hq";

export const HQ_THEMES = [
	{ id: "dark-core", name: "Dark Core", bg: "#09090b", primary: "#a855f7", secondary: "#3b82f6", desc: "Modo oscuro profundo" },
	{ id: "pastel-hq", name: "Pastel HQ", bg: "#f3e8ff", primary: "#c084fc", secondary: "#7dd3fc", desc: "Tema cute original" },
	{ id: "crimson-night", name: "Crimson Night", bg: "#0a0a0a", primary: "#e11d48", secondary: "#9f1239", desc: "Oscuro carmesí" },
] as const;

export function getSavedTheme(): string {
	if (typeof window === "undefined") return DEFAULT_THEME_ID;
	return localStorage.getItem(HQ_THEME_STORAGE_KEY) || DEFAULT_THEME_ID;
}

export function applyTheme(themeId: string): void {
	if (typeof window === "undefined") return;
	localStorage.setItem(HQ_THEME_STORAGE_KEY, themeId);

	const root = document.documentElement;
	if (themeId === "dark-core") {
		root.classList.add("dark");
		root.style.setProperty("--hq-lavender-strong", "271 81% 65%");
		root.style.setProperty("--hq-lavender", "271 81% 65%");
		root.style.setProperty("--hq-blush-strong", "217 91% 60%");
		root.style.setProperty("--hq-blush", "217 91% 60%");
		root.style.setProperty("--hq-sky", "240 10% 8%");
		root.style.setProperty("--hq-mint", "240 10% 8%");
		root.style.setProperty("--hq-ink", "0 0% 98%");
	} else if (themeId === "crimson-night") {
		root.classList.add("dark");
		root.style.setProperty("--hq-lavender-strong", "347 77% 50%");
		root.style.setProperty("--hq-lavender", "347 77% 50%");
		root.style.setProperty("--hq-blush-strong", "343 80% 35%");
		root.style.setProperty("--hq-blush", "343 80% 35%");
		root.style.setProperty("--hq-sky", "0 0% 4%");
		root.style.setProperty("--hq-mint", "0 0% 4%");
		root.style.setProperty("--hq-ink", "0 0% 98%");
	} else {
		root.classList.remove("dark");
		root.style.removeProperty("--hq-lavender-strong");
		root.style.removeProperty("--hq-lavender");
		root.style.removeProperty("--hq-blush-strong");
		root.style.removeProperty("--hq-blush");
		root.style.removeProperty("--hq-sky");
		root.style.removeProperty("--hq-mint");
		root.style.removeProperty("--hq-ink");
	}
}

export function initTheme(): void {
	applyTheme(getSavedTheme());
}
