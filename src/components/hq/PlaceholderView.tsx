import type { LucideIcon } from "lucide-react";

interface PlaceholderViewProps {
	icon: LucideIcon;
	title: string;
	subtitle: string;
	accent?: "lavender" | "blush" | "mint" | "sky";
}

const ACCENT: Record<NonNullable<PlaceholderViewProps["accent"]>, string> = {
	lavender: "from-hq-lavender-strong to-hq-lavender",
	blush: "from-hq-blush-strong to-hq-blush",
	mint: "from-hq-mint-strong to-hq-mint",
	sky: "from-hq-sky-strong to-hq-sky",
};

const PlaceholderView = ({
	icon: Icon,
	title,
	subtitle,
	accent = "lavender",
}: PlaceholderViewProps) => {
	return (
		<section className="glass-panel-strong flex h-full min-h-0 flex-col items-center justify-center gap-4 rounded-3xl p-6 text-center animate-fade-in-up">
			<div className="relative">
				<div
					className={`absolute -inset-4 rounded-full bg-gradient-to-br opacity-30 blur-2xl ${ACCENT[accent]}`}
				/>
				<div
					className={`relative flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br text-white shadow-glass animate-bounce-soft ${ACCENT[accent]}`}
					style={{ animationDuration: "2.4s" }}
				>
					<Icon className="h-9 w-9" strokeWidth={2.2} />
				</div>
			</div>

			<div className="space-y-1">
				<h2 className="font-display text-[22px] font-bold text-hq-ink">{title}</h2>
				<p className="max-w-sm font-body text-[14px] text-hq-ink/60">{subtitle}</p>
			</div>

			<span className="inline-flex items-center gap-1.5 rounded-full bg-white/50 px-3 py-1 font-display text-[12px] font-semibold text-hq-ink/55">
				<span className="h-1.5 w-1.5 rounded-full bg-hq-lavender-strong animate-pulse-soft" />
				en construcción · vuelve pronto
			</span>
		</section>
	);
};

export default PlaceholderView;
