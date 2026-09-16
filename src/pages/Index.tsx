import { useMemo, useState } from "react";
import {
	Gamepad2,
	Gift,
	Calendar,
	Music,
	Vibrate,
	type LucideIcon,
} from "lucide-react";
import { HQ_NAV_ITEMS } from "@/data/hqMockData";
import { MobileTabBar, Sidebar } from "@/components/hq/Sidebar";
import TopBar from "@/components/hq/TopBar";
import ChatView from "@/components/hq/ChatView";
import PlaceholderView from "@/components/hq/PlaceholderView";
import SettingsView from "@/components/hq/SettingsView";

const BLOBS = [
	{ size: 320, top: "-6%", left: "-4%", color: "hsl(var(--hq-lavender-strong))", delay: "0s", dur: "11s" },
	{ size: 360, top: "55%", left: "68%", color: "hsl(var(--hq-sky-strong))", delay: "1.5s", dur: "13s" },
	{ size: 300, top: "62%", left: "-6%", color: "hsl(var(--hq-mint-strong))", delay: "0.8s", dur: "10s" },
	{ size: 280, top: "-4%", left: "62%", color: "hsl(var(--hq-blush-strong))", delay: "2.2s", dur: "12s" },
];

const PLACEHOLDERS: Record<
	string,
	{ icon: LucideIcon; title: string; subtitle: string; accent: "lavender" | "blush" | "mint" | "sky" }
> = {
	soundboard: {
		icon: Music,
		title: "Soundboard",
		subtitle: "Tu colección de sonidos y musiquitas favoritas pronto resonará por aquí.",
		accent: "sky",
	},
	lovense: {
		icon: Vibrate,
		title: "Control Lovense",
		subtitle: "El panel consentido está de camita. Disponible muy pronto, con cariño.",
		accent: "blush",
	},
	juegos: {
		icon: Gamepad2,
		title: "Juegos y Links",
		subtitle: "Co-op, marcadores y enlaces compartidos a un clic de distancia.",
		accent: "mint",
	},
	regalos: {
		icon: Gift,
		title: "Museo de Regalos",
		subtitle: "Tus regalitos y recuerditos guardados se están ordenando en su vitrina.",
		accent: "blush",
	},
	calendario: {
		icon: Calendar,
		title: "Calendario",
		subtitle: "Cuentas atrás, planes y fechas especiales llegarán pronto.",
		accent: "lavender",
	},
};

const Index = () => {
	const [activeId, setActiveId] = useState("chat");

	const blobs = useMemo(
		() =>
			BLOBS.map((b, i) => (
				<span
					key={i}
					className="hq-blob animate-float"
					style={{
						width: b.size,
						height: b.size,
						top: b.top,
						left: b.left,
						background: b.color,
						animationDelay: b.delay,
						animationDuration: b.dur,
					}}
				/>
			)),
		[],
	);

	const renderView = () => {
		if (activeId === "chat") return <ChatView />;
		if (activeId === "ajustes") return <SettingsView />;
		const ph = PLACEHOLDERS[activeId];
		if (!ph) return null;
		return (
			<PlaceholderView
				icon={ph.icon}
				title={ph.title}
				subtitle={ph.subtitle}
				accent={ph.accent}
			/>
		);
	};

	return (
		<div className="hq-stage h-full w-full font-body text-hq-ink">
			{blobs}

			<div className="relative z-10 flex h-full w-full flex-col gap-2 p-2 md:flex-row md:gap-3 md:p-4">
				<Sidebar
					className="hidden md:flex"
					items={HQ_NAV_ITEMS}
					activeId={activeId}
					onSelect={setActiveId}
				/>

				<main className="flex min-w-0 flex-1 flex-col gap-2 md:gap-3">
					<TopBar />

					<div key={activeId} className="min-h-0 flex-1 animate-fade-in-up">
						{renderView()}
					</div>

					<div className="md:hidden">
						<MobileTabBar
							items={HQ_NAV_ITEMS}
							activeId={activeId}
							onSelect={setActiveId}
						/>
					</div>
				</main>
			</div>
		</div>
	);
};

export default Index;
