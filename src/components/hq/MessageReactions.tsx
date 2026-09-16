import type { HqMessageReaction } from "@/data/hqMockData";

interface MessageReactionsProps {
	reactions: HqMessageReaction[];
	localUserId: string;
	onToggle: (emoji: string) => void;
	alignEnd: boolean;
}

/** Fila de reacciones acumuladas en un mensaje. */
const MessageReactions = ({
	reactions,
	localUserId,
	onToggle,
	alignEnd,
}: MessageReactionsProps) => {
	if (reactions.length === 0) return null;

	return (
		<div
			className={[
				"flex flex-wrap gap-1 px-1",
				alignEnd ? "justify-end" : "justify-start",
			].join(" ")}
		>
			{reactions.map((reaction) => {
				const mine = reaction.userIds.includes(localUserId);
				return (
					<button
						key={reaction.emoji}
						type="button"
						onClick={() => onToggle(reaction.emoji)}
						title={
							mine
								? "Quitar tu reacción"
								: `Reaccionar con ${reaction.emoji}`
						}
						aria-pressed={mine}
						className={[
							"flex items-center gap-1 rounded-full border px-1.5 py-0.5 text-[12px] leading-none transition-all duration-150 hover:-translate-y-0.5",
							mine
								? "border-hq-lavender-strong/70 bg-hq-lavender/80 shadow-glass"
								: "border-white/70 bg-white/55 hover:bg-white/80",
						].join(" ")}
					>
						<span className="text-[13px] leading-none">{reaction.emoji}</span>
						<span className="font-display text-[10px] font-bold text-hq-ink/70">
							{reaction.userIds.length}
						</span>
					</button>
				);
			})}
		</div>
	);
};

export default MessageReactions;
