import type { HqMessage } from "@/data/hqMockData";
import { formatMessageTime } from "@/lib/formatTime";

const createMessageId = (now: Date): string =>
	`local-${now.getTime()}-${Math.random().toString(36).slice(2, 8)}`;

/** Crea el mensaje recién escrito por el usuario local, con la hora actual. */
export const createLocalMessage = (
	authorId: string,
	text: string,
	now: Date = new Date()
): HqMessage => ({
	id: createMessageId(now),
	authorId,
	text,
	time: formatMessageTime(now),
	reactions: [],
});

/** Quita un mensaje de la lista, solo si pertenece al autor indicado. */
export const removeOwnMessage = (
	messages: HqMessage[],
	messageId: string,
	authorId: string
): HqMessage[] =>
	messages.filter((message) => !(message.id === messageId && message.authorId === authorId));

/**
 * Alterna la reacción `emoji` del usuario indicado sobre un mensaje:
 * la añade si no existía, la quita si ya estaba puesta, y elimina el
 * contador cuando nadie más la mantiene.
 */
export const toggleMessageReaction = (
	messages: HqMessage[],
	messageId: string,
	emoji: string,
	userId: string
): HqMessage[] =>
	messages.map((message) => {
		if (message.id !== messageId) return message;

		const existing = message.reactions.find((reaction) => reaction.emoji === emoji);
		if (!existing) {
			return {
				...message,
				reactions: [...message.reactions, { emoji, userIds: [userId] }],
			};
		}

		const hasReacted = existing.userIds.includes(userId);
		const userIds = hasReacted
			? existing.userIds.filter((id) => id !== userId)
			: [...existing.userIds, userId];

		const reactions = userIds.length
			? message.reactions.map((reaction) =>
					reaction.emoji === emoji ? { ...reaction, userIds } : reaction
				)
			: message.reactions.filter((reaction) => reaction.emoji !== emoji);

		return { ...message, reactions };
	});
