import {
    Calendar,
    Gamepad2,
    Gift,
    MessageCircle,
    Music,
    Settings,
    Vibrate,
    type LucideIcon,
} from "lucide-react";

export type HqUserStatus = "online" | "sleeping";

export interface HqUser {
    id: string;
    name: string;
    initial: string;
    color: "lavender" | "blush" | "mint" | "sky";
    status: HqUserStatus;
    timeZone: string;
    city: string;
}

export interface HqMessageReaction {
    emoji: string;
    userIds: string[];
}

export interface HqMessage {
    id: string;
    authorId: string;
    text: string;
    time: string;
    reactions: HqMessageReaction[];
}

export interface HqNavItem {
    id: string;
    label: string;
    icon: LucideIcon;
    hint: string;
}

/** Usuario local (tú) formateado en minúsculas para Supabase. */
export const LOCAL_USER_ID = "mimi";

export const HQ_USERS: HqUser[] = [
    {
        id: "mimi",
        name: "Mimi",
        initial: "M",
        color: "blush",
        status: "sleeping",
        timeZone: "America/Caracas",
        city: "Maracaibo",
    },
    {
        id: "lunwi",
        name: "Lunwi",
        initial: "L",
        color: "lavender",
        status: "online",
        timeZone: "America/Mexico_City",
        city: "Aguascalientes",
    },
];

export const HQ_NAV_ITEMS: HqNavItem[] = [
    { id: "chat", label: "Chat", icon: MessageCircle, hint: "Nuestra charla del día a día" },
    { id: "soundboard", label: "Soundboard", icon: Music, hint: "Sonidos y musiquitas" },
    { id: "lovense", label: "Control Lovense", icon: Vibrate, hint: "Modo consentido" },
    { id: "juegos", label: "Juegos y Links", icon: Gamepad2, hint: "Co-op y marcadores" },
    { id: "regalos", label: "Museo de Regalos", icon: Gift, hint: "Tesoritos guardados" },
    { id: "calendario", label: "Calendario", icon: Calendar, hint: "Cuentas y planes" },
    { id: "ajustes", label: "Ajustes", icon: Settings, hint: "Personaliza tu cuartel" },
];

/** Paleta de reacciones rápidas disponibles en el chat. */
export const HQ_REACTION_EMOJIS = ["❤️", "😂", "🥺", "✨", "🔥", "👍"] as const;

export const HQ_MESSAGES: HqMessage[] = [
    {
        id: "m1",
        authorId: "mimi",
        text: "Buenos días, soñito. Anoche soñé que abría una cafetería de pixel art🌙",
        time: "08:41",
        reactions: [{ emoji: "✨", userIds: ["lunwi"] }],
    },
    {
        id: "m2",
        authorId: "lunwi",
        text: "jajaja qué sueño tan tierno. ¿vendías tazas con forma de estrella?",
        time: "08:44",
        reactions: [],
    },
    {
        id: "m3",
        authorId: "mimi",
        text: "¡SÍ! y cada taza cantaba una notita distinta al servirla 🎵",
        time: "08:45",
        reactions: [{ emoji: "❤️", userIds: ["lunwi", "mimi"] }],
    },
    {
        id: "m4",
        authorId: "lunwi",
        text: "obvio que sí. te guardo una con forma de luna para cuando despiertes.",
        time: "08:47",
        reactions: [],
    },
    {
        id: "m5",
        authorId: "mimi",
        text: "este el mejor cuartel-generalista del mundo mundial. sigo durmiendo un rato más 💤",
        time: "08:49",
        reactions: [{ emoji: "🥺", userIds: ["lunwi"] }],
    },
];