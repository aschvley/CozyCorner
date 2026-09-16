const TIME_FORMATTER = new Intl.DateTimeFormat("es-ES", {
	hour: "2-digit",
	minute: "2-digit",
	hour12: false,
});

/** Hora local del momento dado, en formato 24h "HH:mm". */
export const formatMessageTime = (date: Date = new Date()): string =>
	TIME_FORMATTER.format(date);
