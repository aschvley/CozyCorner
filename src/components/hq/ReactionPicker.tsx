import { useEffect, useRef } from "react";
import { HQ_REACTION_EMOJIS } from "@/data/hqMockData";

interface ReactionPickerProps {
	onPick: (emoji: string) => void;
	onClose: () => void;
	/** Lado hacia el que se despliega el panel respecto al botón que lo abre. */
	align?: "left" | "right";
}

/** Menú flotante con la paleta de reacciones rápidas. */
const ReactionPicker = ({ onPick, onClose, align = "left" }: ReactionPickerProps) => {
	const panelRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const handlePointerDown = (event: MouseEvent) => {
			if (!panelRef.current?.contains(event.target as Node)) onClose();
		};
		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") onClose();
		};

		document.addEventListener("mousedown", handlePointerDown);
		document.addEventListener("keydown", handleKeyDown);
		return () => {
			document.removeEventListener("mousedown", handlePointerDown);
			document.removeEventListener("keydown", handleKeyDown);
		};
	}, [onClose]);

	return (
		<div
			ref={panelRef}
			role="menu"
			aria-label="Elige una reacción"
			className={[
				"glass-panel-strong absolute bottom-full z-30 mb-2 flex items-center gap-0.5 rounded-2xl p-1 shadow-glow animate-fade-in-up",
				align === "right" ? "right-0" : "left-0",
			].join(" ")}
		>
			{HQ_REACTION_EMOJIS.map((emoji) => (
				<button
					key={emoji}
					type="button"
					role="menuitem"
					title={`Reaccionar con ${emoji}`}
					onClick={() => {
						onPick(emoji);
						onClose();
					}}
					className="flex h-8 w-8 items-center justify-center rounded-xl text-[17px] leading-none transition-transform duration-150 hover:-translate-y-0.5 hover:bg-white/70 hover:scale-110 active:scale-95"
				>
					{emoji}
				</button>
			))}
		</div>
	);
};

export default ReactionPicker;
