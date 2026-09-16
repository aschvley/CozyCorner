import { useHq } from "@/context/HqContext";
import { useAutoScroll } from "@/hooks/useAutoScroll";
import { AVATAR_BG } from "./avatarStyles";
import ChatComposer from "./ChatComposer";
import MessageBubble from "./MessageBubble";

const ChatHeader = () => {
	const { localUser, partnerUser } = useHq();

	return (
		<div className="flex items-center gap-3 px-1 pb-2">
			<div className="flex -space-x-2">
				{[localUser, partnerUser].map((user) => (
					<div
						key={user.id}
						className={`flex h-9 w-9 items-center justify-center rounded-full border-2 border-white text-[13px] font-bold text-white shadow-glass ${AVATAR_BG[user.color]}`}
					>
						{user.initial}
					</div>
				))}
			</div>
			<div className="leading-tight">
				<p className="font-display text-[16px] font-bold text-hq-ink">
					{localUser.name} & {partnerUser.name}
				</p>
				<p className="flex items-center gap-1.5 text-[11px] font-medium text-hq-ink/60">
					<span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse-soft" />
					Sala privada · 2 conectados
				</p>
			</div>
		</div>
	);
};

const EmptyChat = () => (
	<div className="flex h-full flex-col items-center justify-center gap-1 py-8 text-center">
		<p className="font-display text-[14px] font-bold text-hq-ink/70">
			Aún no hay mensajitos 💌
		</p>
		<p className="font-body text-[12px] text-hq-ink/50">
			Escribe el primero para empezar la charla.
		</p>
	</div>
);

/** Módulo de chat: mensajes con estado propio, scroll automático y acciones. */
const ChatView = () => {
	const { messages, sendMessage } = useHq();
	const lastMessageId = messages.length > 0 ? messages[messages.length - 1].id : undefined;
	const scrollRef = useAutoScroll<HTMLDivElement>(lastMessageId);

	return (
		<section className="glass-panel-strong flex h-full min-h-0 flex-col rounded-3xl p-3">
			<ChatHeader />

			<div ref={scrollRef} className="hq-scroll mt-1 flex-1 overflow-y-auto pr-1">
				{messages.length === 0 ? (
					<EmptyChat />
				) : (
					<div className="flex flex-col gap-3 pb-1">
						{messages.map((message) => (
							<MessageBubble key={message.id} message={message} />
						))}
					</div>
				)}
			</div>

			<ChatComposer onSend={sendMessage} />
		</section>
	);
};

export default ChatView;
