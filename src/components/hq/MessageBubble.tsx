import { useState } from "react";
import { LOCAL_USER_ID, type HqMessage } from "@/data/hqMockData";
import { useHq } from "@/context/HqContext";
import { AVATAR_BG } from "./avatarStyles";
import MessageActions from "./MessageActions";
import MessageReactions from "./MessageReactions";
import ReactionPicker from "./ReactionPicker";

/** Burbuja de un mensaje con avatar, reacciones y acciones interactivas. */
const MessageBubble = ({ message }: { message: HqMessage }) => {
	const { users, toggleReaction, deleteMessage } = useHq();
	const [isPickerOpen, setIsPickerOpen] = useState(false);
	const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);

	const author = users.find((u) => u.id === message.authorId);
	const mine = message.authorId === LOCAL_USER_ID;

	if (!author) return null;

	const toggleEmoji = (emoji: string) => {
		void toggleReaction(message.id, emoji);
	};

	const confirmDelete = () => {
		setIsConfirmingDelete(false);
		void deleteMessage(message.id);
	};

	const toolbarOpen = isPickerOpen || isConfirmingDelete;

	return (
		<div
			data-message-id={message.id}
			className={[
				"group flex w-full items-end gap-2 animate-fade-in-up",
				mine ? "flex-row-reverse" : "flex-row",
			].join(" ")}
		>
			<div
				className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[12px] font-bold text-white shadow-glass ${AVATAR_BG[author.color]}`}
			>
				{author.initial}
			</div>

			<div
				className={[
					"flex min-w-0 max-w-[74%] flex-col gap-1",
					mine ? "items-end" : "items-start",
				].join(" ")}
			>
				<div
					className={[
						"break-words rounded-2xl px-3.5 py-2 text-[14px] leading-snug shadow-glass",
						mine
							? "rounded-br-md bg-gradient-to-br from-hq-lavender-strong to-hq-lavender text-hq-ink"
							: "rounded-bl-md bg-gradient-to-br from-hq-blush-strong to-hq-blush text-hq-ink",
					].join(" ")}
				>
					{message.text}
				</div>

				<MessageReactions
					reactions={message.reactions}
					localUserId={LOCAL_USER_ID}
					onToggle={toggleEmoji}
					alignEnd={mine}
				/>

				<span className="px-1 text-[10px] font-medium text-hq-ink/50">
					{message.time}
				</span>
			</div>

			<div
				className={[
					"relative mb-1 flex shrink-0 items-center gap-0.5 transition-opacity duration-150",
					"[@media(hover:hover)]:opacity-0",
					"[@media(hover:hover)]:group-hover:opacity-100",
					"[@media(hover:hover)]:group-focus-within:opacity-100",
				].join(" ")}
				style={toolbarOpen ? { opacity: 1 } : undefined}
			>
				{isPickerOpen && (
					<ReactionPicker
						onPick={toggleEmoji}
						onClose={() => setIsPickerOpen(false)}
						align={mine ? "right" : "left"}
					/>
				)}
				<MessageActions
					isMine={mine}
					isReactOpen={isPickerOpen}
					isConfirmingDelete={isConfirmingDelete}
					onToggleReact={() => setIsPickerOpen((open) => !open)}
					onRequestDelete={() => setIsConfirmingDelete(true)}
					onCancelDelete={() => setIsConfirmingDelete(false)}
					onConfirmDelete={confirmDelete}
				/>
			</div>
		</div>
	);
};

export default MessageBubble;
