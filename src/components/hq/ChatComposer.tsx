import { useState, type FormEvent } from "react";
import { Image as ImageIcon, Mic, Send, Video } from "lucide-react";
import { Input } from "@/components/ui/input";

interface ChatComposerProps {
	onSend: (text: string) => Promise<void> | void;
}

const ICON_BUTTON =
	"flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-hq-ink/60 transition-all hover:-translate-y-0.5 hover:bg-white/60";

/** Entrada de texto del chat: envía con el botón o con Enter. */
const ChatComposer = ({ onSend }: ChatComposerProps) => {
	const [draft, setDraft] = useState("");
	const canSend = draft.trim().length > 0;

	const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const text = draft.trim();
		if (!text) return;

		setDraft("");
		void onSend(text);
	};

	return (
		<form onSubmit={handleSubmit} className="mt-2 flex items-center gap-2">
			<div className="glass-panel flex flex-1 items-center gap-1 rounded-2xl p-1.5">
				<button
					type="button"
					title="Adjuntar foto"
					className={`${ICON_BUTTON} hover:text-hq-lavender-strong`}
				>
					<ImageIcon className="h-[18px] w-[18px]" strokeWidth={2.2} />
				</button>

				<Input
					value={draft}
					onChange={(event) => setDraft(event.target.value)}
					placeholder="Escribe un mensajito tierno…"
					aria-label="Mensaje"
					autoComplete="off"
					className="min-w-0 flex-1 border-0 bg-transparent px-1 font-body text-[14px] text-hq-ink placeholder:text-hq-ink/40 focus-visible:ring-0 focus-visible:ring-offset-0"
				/>

				<button
					type="button"
					title="Nota de voz"
					className={`${ICON_BUTTON} hover:text-hq-blush-strong`}
				>
					<Mic className="h-[18px] w-[18px]" strokeWidth={2.2} />
				</button>

				<button
					type="submit"
					disabled={!canSend}
					title="Enviar (Enter)"
					aria-label="Enviar mensaje"
					className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-hq-lavender-strong to-hq-lavender text-white shadow-glass transition-all hover:-translate-y-0.5 hover:shadow-glow disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0"
				>
					<Send className="h-[18px] w-[18px]" strokeWidth={2.2} />
				</button>
			</div>

			<button
				type="button"
				title="Llamada / Stream"
				className="flex h-[42px] shrink-0 items-center gap-2 rounded-2xl bg-gradient-to-br from-hq-blush-strong to-hq-lavender-strong px-3 font-display text-[13px] font-bold text-white shadow-glass transition-all hover:-translate-y-0.5 hover:shadow-glow"
			>
				<Video className="h-[18px] w-[18px]" strokeWidth={2.3} />
				<span className="hidden sm:inline">Llamada</span>
			</button>
		</form>
	);
};

export default ChatComposer;
