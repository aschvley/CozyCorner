import { Castle } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import SleepingBuddy from "./SleepingBuddy";
import type { HqNavItem } from "@/data/hqMockData";

interface SidebarProps {
	items: HqNavItem[];
	activeId: string;
	onSelect: (id: string) => void;
	className?: string;
}

const NavButton = ({
	item,
	active,
	onClick,
}: {
	item: HqNavItem;
	active: boolean;
	onClick: () => void;
}) => {
	const Icon: LucideIcon = item.icon;
	return (
		<button
			type="button"
			onClick={onClick}
			aria-current={active ? "page" : undefined}
			title={item.hint}
			className={[
				"group relative flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-all duration-200",
				"hover:-translate-y-0.5 hover:bg-white/55",
				active
					? "bg-hq-lavender/70 text-hq-ink shadow-glass"
					: "text-hq-ink/65 hover:text-hq-ink",
			].join(" ")}
		>
			{active && (
				<span className="absolute left-0 top-1/2 h-7 w-1.5 -translate-y-1/2 rounded-full bg-hq-lavender-strong shadow-glow" />
			)}
			<span
				className={[
					"flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-all duration-200",
					"group-hover:scale-110",
					active
						? "bg-white/70 text-hq-lavender-strong"
						: "bg-white/40 text-hq-ink/60 group-hover:bg-white/60",
				].join(" ")}
			>
				<Icon className="h-[18px] w-[18px]" strokeWidth={2.2} />
			</span>
			<span className="font-display text-[15px] font-semibold leading-none">
				{item.label}
			</span>
		</button>
	);
};

/** Barra lateral de escritorio (columna fija a la izquierda). */
export const Sidebar = ({ items, activeId, onSelect, className }: SidebarProps) => {
	return (
		<aside
			className={[
				"glass-panel-strong flex w-[224px] shrink-0 flex-col rounded-3xl p-3",
				className ?? "",
			].join(" ")}
		>
			{/* logo */}
			<div className="flex items-center gap-2.5 px-1 pb-3">
				<div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-hq-lavender-strong to-hq-blush-strong text-white shadow-glow">
					<Castle className="h-6 w-6" strokeWidth={2.3} />
				</div>
				<div className="leading-tight">
					<p className="font-display text-[15px] font-bold text-hq-ink">Cuartel</p>
					<p className="font-display text-[11px] font-medium text-hq-ink/55">general privado</p>
				</div>
			</div>

			<nav className="flex flex-1 flex-col gap-1.5">
				{items.map((item) => (
					<NavButton
						key={item.id}
						item={item}
						active={item.id === activeId}
						onClick={() => onSelect(item.id)}
					/>
				))}
			</nav>

			<SleepingBuddy />
		</aside>
	);
};

/** Barra inferior para móvil (íconos en fila). */
export const MobileTabBar = ({
	items,
	activeId,
	onSelect,
}: {
	items: HqNavItem[];
	activeId: string;
	onSelect: (id: string) => void;
}) => {
	return (
		<nav className="glass-panel-strong flex shrink-0 items-stretch gap-1 overflow-x-auto rounded-3xl p-1.5">
			{items.map((item) => {
				const Icon: LucideIcon = item.icon;
				const active = item.id === activeId;
				return (
					<button
						key={item.id}
						type="button"
						onClick={() => onSelect(item.id)}
						aria-current={active ? "page" : undefined}
						className={[
							"flex min-w-[68px] flex-1 flex-col items-center gap-1 rounded-2xl py-2 transition-all duration-200",
							active
								? "bg-hq-lavender/70 text-hq-ink shadow-glass"
								: "text-hq-ink/65 hover:bg-white/55",
						].join(" ")}
					>
						<Icon
							className={active ? "h-5 w-5 text-hq-lavender-strong" : "h-5 w-5"}
							strokeWidth={2.3}
						/>
						<span className="font-display text-[10px] font-semibold leading-none">
							{item.label}
						</span>
					</button>
				);
			})}
		</nav>
	);
};
