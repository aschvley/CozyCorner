import type { HqUser } from "@/data/hqMockData";

/** Degradado de fondo del avatar según el color asignado al usuario. */
export const AVATAR_BG: Record<HqUser["color"], string> = {
	lavender: "bg-gradient-to-br from-hq-lavender-strong to-hq-lavender",
	blush: "bg-gradient-to-br from-hq-blush-strong to-hq-blush",
	mint: "bg-gradient-to-br from-hq-mint-strong to-hq-mint",
	sky: "bg-gradient-to-br from-hq-sky-strong to-hq-sky",
};
