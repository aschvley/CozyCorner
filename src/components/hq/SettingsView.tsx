import { useState, useEffect } from "react";
import { User, Palette, Settings } from "lucide-react";
import { useHq } from "@/context/HqContext";
import { Input } from "@/components/ui/input";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";

const THEMES = [
    { id: "dark-core", name: "Dark Core", bg: "#09090b", primary: "#a855f7", secondary: "#3b82f6", desc: "Modo oscuro profundo" },
    { id: "pastel-hq", name: "Pastel HQ", bg: "#f3e8ff", primary: "#c084fc", secondary: "#7dd3fc", desc: "Tema cute original" },
    { id: "crimson-night", name: "Crimson Night", bg: "#0a0a0a", primary: "#e11d48", secondary: "#9f1239", desc: "Oscuro carmesí" },
];

export default function SettingsView() {
    const { localUser, updateUser } = useHq();
    
    // Leer tema guardado o usar pastel-hq por defecto
    const [selectedTheme, setSelectedTheme] = useState(() => {
        return localStorage.getItem("hq_theme") || "pastel-hq";
    });

    const applyTheme = (themeId: string) => {
        setSelectedTheme(themeId);
        localStorage.setItem("hq_theme", themeId); // Persistencia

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
        } else if (themeId === "pastel-hq") {
            root.classList.remove("dark");
            root.style.removeProperty("--hq-lavender-strong");
            root.style.removeProperty("--hq-lavender");
            root.style.removeProperty("--hq-blush-strong");
            root.style.removeProperty("--hq-blush");
            root.style.removeProperty("--hq-sky");
            root.style.removeProperty("--hq-mint");
            root.style.removeProperty("--hq-ink");
        } else if (themeId === "crimson-night") {
            root.classList.add("dark");
            root.style.setProperty("--hq-lavender-strong", "347 77% 50%");
            root.style.setProperty("--hq-lavender", "347 77% 50%");
            root.style.setProperty("--hq-blush-strong", "343 80% 35%");
            root.style.setProperty("--hq-blush", "343 80% 35%");
            root.style.setProperty("--hq-sky", "0 0% 4%");
            root.style.setProperty("--hq-mint", "0 0% 4%");
            root.style.setProperty("--hq-ink", "0 0% 98%");
        }
    };

    // Reaplicar el tema al abrir/refrescar la pantalla
    useEffect(() => {
        applyTheme(selectedTheme);
    }, []);

    return (
        <section className="glass-panel-strong flex h-full min-h-0 flex-col overflow-y-auto rounded-3xl p-4 sm:p-6 hq-scroll">
            <div className="mb-6 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-hq-lavender-strong to-hq-blush-strong text-white shadow-glow">
                    <Settings className="h-6 w-6" strokeWidth={2.3} />
                </div>
                <div>
                    <h2 className="font-display text-xl font-bold text-hq-ink">Ajustes</h2>
                    <p className="font-display text-sm font-medium text-hq-ink/60">Personaliza tu experiencia</p>
                </div>
            </div>

            <div className="space-y-8">
                {/* Perfil */}
                <div className="glass-panel rounded-2xl p-5">
                    <h3 className="mb-4 flex items-center gap-2 font-display text-lg font-semibold text-hq-ink">
                        <User className="h-5 w-5 text-hq-lavender-strong" /> Perfil
                    </h3>
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                        <div className="flex-1 space-y-1.5">
                            <label className="font-display text-sm font-semibold text-hq-ink/80">Nombre de usuario</label>
                            <Input 
                                type="text" 
                                value={localUser.name}
                                onChange={(e) => updateUser(localUser.id, { name: e.target.value, initial: e.target.value.charAt(0).toUpperCase() })}
                                className="w-full rounded-xl bg-white/50 px-3 py-2 font-body text-hq-ink outline-none focus:ring-2 focus:ring-hq-lavender-strong/50"
                            />
                        </div>
                        <div className="flex-1 space-y-1.5">
                            <label className="font-display text-sm font-semibold text-hq-ink/80">Avatar</label>
                            <Select 
                                value={localUser.color}
                                onValueChange={(value) => updateUser(localUser.id, { color: value as "lavender" | "blush" | "mint" | "sky" })}
                            >
                                <SelectTrigger className="w-full rounded-xl bg-white/50 px-3 py-2 font-body text-hq-ink outline-none focus:ring-2 focus:ring-hq-lavender-strong/50">
                                    <SelectValue placeholder="Selecciona un color" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="lavender">Lavanda</SelectItem>
                                    <SelectItem value="blush">Rubor</SelectItem>
                                    <SelectItem value="mint">Menta</SelectItem>
                                    <SelectItem value="sky">Cielo</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </div>

                {/* Temas */}
                <div className="glass-panel rounded-2xl p-5">
                    <h3 className="mb-4 flex items-center gap-2 font-display text-lg font-semibold text-hq-ink">
                        <Palette className="h-5 w-5 text-hq-blush-strong" /> Temas
                    </h3>
                    <div className="grid gap-3 sm:grid-cols-3">
                        {THEMES.map((t) => (
                            <button
                                key={t.id}
                                onClick={() => applyTheme(t.id)}
                                className={`flex flex-col items-start gap-2 rounded-xl p-3 text-left transition-all hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-hq-lavender-strong/50 ${
                                    selectedTheme === t.id ? "bg-white/80 ring-2 ring-hq-lavender-strong shadow-sm" : "bg-white/40 hover:bg-white/60"
                                }`}
                            >
                                <div className="flex w-full items-center justify-between">
                                    <span className="font-display font-semibold text-hq-ink">{t.name}</span>
                                    <div className="flex gap-1">
                                        <span className="h-3 w-3 rounded-full" style={{ backgroundColor: t.primary }} />
                                        <span className="h-3 w-3 rounded-full" style={{ backgroundColor: t.secondary }} />
                                    </div>
                                </div>
                                <span className="text-[11px] font-medium text-hq-ink/60">{t.desc}</span>
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}