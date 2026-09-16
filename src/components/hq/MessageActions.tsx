import { Check, SmilePlus, Trash2, X } from "lucide-react";

interface MessageActionsProps {
	isMine: boolean;
	isReactOpen: boolean;
	isConfirmingDelete: boolean;
	onToggleReact: () => void;
	onRequestDelete: () => void;
	onCancelDelete: () => void;
	onConfirmDelete: () => void;
}

const ACTION_BUTTON =
	"flex h-7 w-7 items-center justify-center rounded-xl text-hq-ink/55 transition-all duration-150 hover:-translate-y-0.5 hover:bg-white/70 hover:text-hq-ink";

/** Botones de reaccionar/borrar que aparecen junto a cada mensaje. */
const MessageActions = ({
	isMine,
	isReactOpen,
	isConfirmingDelete,
	onToggleReact,
	onRequestDelete,
	onCancelDelete,
	onConfirmDelete,
}: MessageActionsProps) => {
	if (isConfirmingDelete) {
		return (
			<div className="glass-panel flex items-center gap-1 rounded-xl p-0.5 animate-fade-in-up">
				<span className="pl-1.5 pr-0.5 font-display text-[11px] font-bold text-hq-ink/70">
					¿Borrar?
				</span>
				<button
					type="button"
					title="Sí, borrar mensaje"
					onClick={onConfirmDelete}
					className={`${ACTION_BUTTON} text-hq-blush-strong hover:text-hq-blush-strong`}
				>
					<Check className="h-4 w-4" strokeWidth={2.6} />
				</button>
				<button
					type="button"
					title="Cancelar"
					onClick={onCancelDelete}
					className={ACTION_BUTTON}
				>
					<X className="h-4 w-4" strokeWidth={2.6} />
				</button>
			</div>
		);
	}

	return (
		<>
			<button
				type="button"
				title="Reaccionar"
				aria-haspopup="menu"
				aria-expanded={isReactOpen}
				onClick={onToggleReact}
				className={`${ACTION_BUTTON} ${isReactOpen ? "bg-white/70 text-hq-ink" : ""}`}
			>
				<SmilePlus className="h-[15px] w-[15px]" strokeWidth={2.3} />
			</button>
			{isMine && (
				<button
					type="button"
					title="Borrar mensaje"
					onClick={onRequestDelete}
					className={`${ACTION_BUTTON} hover:text-hq-blush-strong`}
				>
					<Trash2 className="h-[15px] w-[15px]" strokeWidth={2.3} />
				</button>
			)}
		</>
	);
};

export default MessageActions;
