import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
    type ReactNode,
} from "react";
import {
    HQ_USERS,
    LOCAL_USER_ID,
    type HqMessage,
    type HqUser,
} from "@/data/hqMockData";
import { supabase } from "@/lib/supabase";

interface HqContextType {
    users: HqUser[];
    messages: HqMessage[];
    localUser: HqUser;
    partnerUser: HqUser;
    updateUser: (id: string, data: Partial<HqUser>) => Promise<void>;
    sendMessage: (text: string) => Promise<void>;
    deleteMessage: (messageId: string) => Promise<void>;
    toggleReaction: (messageId: string, emoji: string) => Promise<void>;
    fetchMessages: () => Promise<void>;
}

const HqContext = createContext<HqContextType | undefined>(undefined);

export function HqProvider({ children }: { children: ReactNode }) {
    const [users, setUsers] = useState<HqUser[]>(HQ_USERS);
    const [messages, setMessages] = useState<HqMessage[]>([]);

    // Detectar si la URL trae ?user=lunwi o ?user=mimi
    const activeUserId = useMemo(() => {
        if (typeof window !== "undefined") {
            const params = new URLSearchParams(window.location.search);
            const userParam = params.get("user");
            if (userParam && (userParam.toLowerCase() === "lunwi" || userParam.toLowerCase() === "mimi")) {
                return userParam.toLowerCase();
            }
        }
        return LOCAL_USER_ID.toLowerCase();
    }, []);

    // Derivados dinámicos según la URL
    const localUser = useMemo(
        () => users.find((u) => u.id.toLowerCase() === activeUserId) || users[0],
        [users, activeUserId]
    );
    const partnerUser = useMemo(
        () => users.find((u) => u.id.toLowerCase() !== activeUserId) || users[1],
        [users, activeUserId]
    );

    // Cargar mensajes y reacciones desde Supabase
    const fetchMessages = useCallback(async () => {
        const { data: rawMessages, error: msgError } = await supabase
            .from("messages")
            .select("*")
            .order("created_at", { ascending: true });

        if (msgError) {
            console.error("Error al cargar mensajes:", msgError);
            return;
        }

        const { data: rawReactions, error: reactError } = await supabase
            .from("reactions")
            .select("*");

        if (reactError) {
            console.error("Error al cargar reacciones:", reactError);
            return;
        }

        const formattedMessages: HqMessage[] = (rawMessages || []).map((msg) => {
            const msgReactions = (rawReactions || []).filter((r) => r.message_id === msg.id);
            
            const groupedReactions: { [emoji: string]: string[] } = {};
            msgReactions.forEach((r) => {
                if (!groupedReactions[r.emoji]) groupedReactions[r.emoji] = [];
                groupedReactions[r.emoji].push(r.user_id);
            });

            const reactions = Object.keys(groupedReactions).map((emoji) => ({
                emoji,
                userIds: groupedReactions[emoji],
            }));

            return {
                id: msg.id,
                authorId: msg.author_id,
                text: msg.text,
                time: msg.time,
                reactions,
            };
        });

        setMessages(formattedMessages);
    }, []);

    // Suscripción Realtime en vivo
    useEffect(() => {
        fetchMessages();

        const channel = supabase
            .channel("public:hq_changes")
            .on("postgres_changes", { event: "*", schema: "public", table: "messages" }, () => {
                fetchMessages();
            })
            .on("postgres_changes", { event: "*", schema: "public", table: "reactions" }, () => {
                fetchMessages();
            })
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [fetchMessages]);

    // Enviar mensaje como el usuario activo
    const sendMessage = useCallback(async (text: string) => {
        const now = new Date();
        const timeString = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
        const newMessageId = `msg_${Date.now()}`;

        const { error } = await supabase.from("messages").insert([
            {
                id: newMessageId,
                author_id: activeUserId,
                text,
                time: timeString,
            },
        ]);

        if (error) console.error("Error enviando mensaje a Supabase:", error);
    }, [activeUserId]);

    // Borrar mensaje
    const deleteMessage = useCallback(async (messageId: string) => {
        const { error } = await supabase.from("messages").delete().eq("id", messageId);
        if (error) console.error("Error eliminando mensaje:", error);
    }, []);

    // Toggle de reacción como el usuario activo
    const toggleReaction = useCallback(async (messageId: string, emoji: string) => {
        const { data: existing } = await supabase
            .from("reactions")
            .select("*")
            .eq("message_id", messageId)
            .eq("emoji", emoji)
            .eq("user_id", activeUserId)
            .maybeSingle();

        if (existing) {
            await supabase.from("reactions").delete().eq("id", existing.id);
        } else {
            await supabase.from("reactions").insert([
                {
                    message_id: messageId,
                    emoji,
                    user_id: activeUserId,
                },
            ]);
        }
    }, [activeUserId]);

    // Actualizar usuario
    const updateUser = useCallback(async (id: string, data: Partial<HqUser>) => {
        setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...data } : u)));
    }, []);

    const value = useMemo<HqContextType>(
        () => ({
            users,
            messages,
            localUser,
            partnerUser,
            updateUser,
            sendMessage,
            deleteMessage,
            toggleReaction,
            fetchMessages,
        }),
        [
            users,
            messages,
            localUser,
            partnerUser,
            updateUser,
            sendMessage,
            deleteMessage,
            toggleReaction,
            fetchMessages,
        ]
    );

    return <HqContext.Provider value={value}>{children}</HqContext.Provider>;
}

export function useHq() {
    const context = useContext(HqContext);
    if (!context) {
        throw new Error("useHq must be used within an HqProvider");
    }
    return context;
}