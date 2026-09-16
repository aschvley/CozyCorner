import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import type { HqUser } from "@/data/hqMockData";
import { useHq } from "@/context/HqContext";

const AVATAR_BG: Record<HqUser["color"], string> = {
    lavender: "bg-gradient-to-br from-hq-lavender-strong to-hq-lavender",
    blush: "bg-gradient-to-br from-hq-blush-strong to-hq-blush",
    mint: "bg-gradient-to-br from-hq-mint-strong to-hq-mint",
    sky: "bg-gradient-to-br from-hq-sky-strong to-hq-sky",
};

/** Devuelve {time, hour, isDay} para una zona horaria concreta en `date`. */
function zoneInfo(date: Date, timeZone: string) {
    const time = new Intl.DateTimeFormat("es-ES", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone,
    }).format(date);
    const hourStr = new Intl.DateTimeFormat("en-US", {
        hour: "2-digit",
        hour12: false,
        timeZone,
    }).format(date);
    const hour = (Number(hourStr) % 24) || 0;
    return { time, hour, isDay: hour >= 7 && hour < 20 };
}

const Clock = ({ user, date }: { user: HqUser; date: Date }) => {
    const { time, isDay } = zoneInfo(date, user.timeZone);
    return (
        <div className="flex items-center gap-2 rounded-2xl bg-white/45 px-3 py-1.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/70 text-hq-sun-strong shadow-inner">
                {isDay ? (
                    <Sun className="h-[18px] w-[18px]" strokeWidth={2.4} />
                ) : (
                    <Moon className="h-[18px] w-[18px] text-hq-lavender-strong" strokeWidth={2.4} />
                )}
            </span>
            <div className="leading-tight">
                <p className="font-display text-[17px] font-bold tabular-nums text-hq-ink">{time}</p>
                <p className="text-[10px] font-medium text-hq-ink/55">{user.city}</p>
            </div>
        </div>
    );
};

const Weather = ({ temp, desc, city, isDay }: { temp: string; desc: string; city: string; isDay: boolean }) => {
    return (
        <div className="flex items-center gap-2.5 rounded-2xl bg-white/45 px-3 py-1.5">
            <div className="relative h-9 w-9">
                {isDay ? (
                    <>
                        {/* rayos giratorios */}
                        <div
                            className="absolute inset-0 animate-spin-slow rounded-full opacity-80"
                            style={{
                                background:
                                    "repeating-conic-gradient(hsl(var(--hq-sun-strong)) 0deg 6deg, transparent 6deg 45deg)",
                                WebkitMaskImage:
                                    "radial-gradient(circle, transparent 42%, #000 44%, #000 100%)",
                                maskImage: "radial-gradient(circle, transparent 42%, #000 44%, #000 100%)",
                            }}
                        />
                        {/* disco del sol */}
                        <div className="absolute left-1/2 top-1/2 h-[18px] w-[18px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-hq-sun to-hq-sun-strong shadow-[0_0_14px_hsl(var(--hq-sun-strong)/0.7)]" />
                    </>
                ) : (
                    <>
                        {/* luna */}
                        <Moon className="absolute left-1/2 top-1/2 h-[18px] w-[18px] -translate-x-1/2 -translate-y-1/2 text-hq-lavender-strong" strokeWidth={2.4} fill="currentColor" />
                    </>
                )}
                {/* nube a la deriva */}
                <div className="absolute -right-1 top-1 h-2 w-6 animate-drift rounded-full bg-white/90" />
            </div>
            <div className="leading-tight">
                <p className="font-display text-[15px] font-bold tabular-nums text-hq-ink">{temp}</p>
                <p className="text-[10px] font-medium text-hq-ink/55">{city} · {desc}</p>
            </div>
        </div>
    );
};

const StatusChip = ({ user }: { user: HqUser }) => {
    const online = user.status === "online";
    return (
        <div className="flex items-center gap-2 rounded-2xl bg-white/45 px-2.5 py-1.5">
            <div className={`relative flex h-8 w-8 items-center justify-center rounded-full text-[13px] font-bold text-white shadow-glass ${AVATAR_BG[user.color]}`}>
                {user.initial}
                <span
                    className={[
                        "absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white",
                        online ? "bg-emerald-400 animate-pulse-soft" : "bg-hq-lavender-strong",
                    ].join(" ")}
                />
            </div>
            <div className="leading-tight">
                <p className="font-display text-[13px] font-bold text-hq-ink">{user.name}</p>
                <p className="flex items-center gap-1 text-[10px] font-medium text-hq-ink/60">
                    {online ? (
                        <>
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> En línea
                        </>
                    ) : (
                        <>
                            <Moon className="h-2.5 w-2.5 text-hq-lavender-strong" /> Durmiendo
                        </>
                    )}
                </p>
            </div>
        </div>
    );
};

const TopBar = () => {
    const [now, setNow] = useState(() => new Date());
    const { users } = useHq();

    // Búsqueda por ID seguro (problema #3 solucionado)
    const Lunwi = users.find((u) => u.id.toLowerCase() === "lunwi") || users[0];
    const Mimi = users.find((u) => u.id.toLowerCase() === "mimi") || users[1];

    // Estados para el clima real (problema #2 solucionado)
    const [weatherLunwi, setWeatherLunwi] = useState({ temp: "--°C", desc: "Cargando..." });
    const [weatherMimi, setWeatherMimi] = useState({ temp: "--°C", desc: "Cargando..." });

    useEffect(() => {
        const id = setInterval(() => setNow(new Date()), 1000);
        return () => clearInterval(id);
    }, []);

    // Fetch del clima en tiempo real usando Open-Meteo
    useEffect(() => {
        const fetchWeather = async () => {
            try {
                // Maracaibo (Mimi)
                const resMimi = await fetch(
                    "https://api.open-meteo.com/v1/forecast?latitude=10.6427&longitude=-71.6125&current_weather=true"
                );
                const dataMimi = await resMimi.json();
                if (dataMimi.current_weather) {
                    setWeatherMimi({
                        temp: `${Math.round(dataMimi.current_weather.temperature)}°C`,
                        desc: "En vivo",
                    });
                }

                // Aguascalientes (Lunwi)
                const resLunwi = await fetch(
                    "https://api.open-meteo.com/v1/forecast?latitude=21.8823&longitude=-102.2826&current_weather=true"
                );
                const dataLunwi = await resLunwi.json();
                if (dataLunwi.current_weather) {
                    setWeatherLunwi({
                        temp: `${Math.round(dataLunwi.current_weather.temperature)}°C`,
                        desc: "En vivo",
                    });
                }
            } catch (e) {
                console.error("Error obteniendo clima:", e);
            }
        };

        fetchWeather();
        const interval = setInterval(fetchWeather, 10 * 60 * 1000); // Actualiza cada 10 min
        return () => clearInterval(interval);
    }, []);

    const lunwiZone = zoneInfo(now, Lunwi.timeZone);
    const mimiZone = zoneInfo(now, Mimi.timeZone);

    return (
        <header className="glass-panel flex flex-wrap items-center gap-2.5 rounded-3xl px-3 py-2.5">
            <Weather temp={weatherLunwi.temp} desc={weatherLunwi.desc} city={Lunwi.city} isDay={lunwiZone.isDay} />
            <Weather temp={weatherMimi.temp} desc={weatherMimi.desc} city={Mimi.city} isDay={mimiZone.isDay} />
            <div className="mx-1 hidden h-8 w-px bg-hq-ink/10 sm:block" />
            <Clock user={Lunwi} date={now} />
            <Clock user={Mimi} date={now} />
            <div className="ml-auto flex flex-wrap items-center gap-2.5">
                <StatusChip user={Lunwi} />
                <StatusChip user={Mimi} />
            </div>
        </header>
    );
};

export default TopBar;