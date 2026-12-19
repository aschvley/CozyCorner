import { useState } from "react";
import { User, Palette, Settings } from "lucide-react";
import { useHq } from "@/context/HqContext";
import { Input } from "@/components/ui/input";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { HQ_THEMES, applyTheme, getSavedTheme } from "@/lib/theme";

export default function SettingsView() {
    const { localUser, updateUser } = useHq();
    const [selectedTheme, setSelectedTheme] = useState(getSavedTheme);

    const handleSelectTheme = (themeId: string) => {
        setSelectedTheme(themeId);
        applyTheme(themeId);
    };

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
                        {HQ_THEMES.map((t) => (
                            <button
                                key={t.id}
                                onClick={() => handleSelectTheme(t.id)}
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