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

export type UserActionStatus = "typing" | "recording" | "uploading" | null;

interface HqContextType {
    users: HqUser[];
    messages: HqMessage[];
    localUser: HqUser;
    partnerUser: HqUser;
    partnerStatus: UserActionStatus;
    sendUserStatus: (status: UserActionStatus) => void;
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
    const [partnerStatus, setPartnerStatus] = useState<UserActionStatus>(null);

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

    const localUser = useMemo(
        () => users.find((u) => u.id.toLowerCase() === activeUserId) || users[0],
        [users, activeUserId]
    );
    const partnerUser = useMemo(
        () => users.find((u) => u.id.toLowerCase() !== activeUserId) || users[1],
        [users, activeUserId]
    );

    const fetchMessages = useCallback(async () => {
        const { data: rawMessages, error: msgError } = await supabase
            .from("messages")
            .select("*")
            .order("created_at", { ascending: true });

        if (msgError) return console.error("Error al cargar mensajes:", msgError);

        const { data: rawReactions, error: reactError } = await supabase
            .from("reactions")
            .select("*");

        if (reactError) return console.error("Error al cargar reacciones:", reactError);

        const formattedMessages: HqMessage[] = (rawMessages || []).map((msg) => {
            const msgReactions = (rawReactions || []).filter((r) => r.message_id === msg.id);
            const groupedReactions: { [emoji: string]: string[] } = {};
            msgReactions.forEach((r) => {
                if (!groupedReactions[r.emoji]) groupedReactions[r.emoji] = [];
                groupedReactions[r.emoji].push(r.user_id);
            });

            return {
                id: msg.id,
                authorId: msg.author_id,
                text: msg.text,
                time: msg.time,
                reactions: Object.keys(groupedReactions).map((emoji) => ({
                    emoji,
                    userIds: groupedReactions[emoji],
                })),
            };
        });

        setMessages(formattedMessages);
    }, []);

    // Suscripción Realtime y Broadcast para Typing/Recording Status
    useEffect(() => {
        fetchMessages();

        const channel = supabase.channel("public:hq_changes", {
            config: { broadcast: { self: false } },
        });

        channel
            .on("postgres_changes", { event: "*", schema: "public", table: "messages" }, () => fetchMessages())
            .on("postgres_changes", { event: "*", schema: "public", table: "reactions" }, () => fetchMessages())
            .on("broadcast", { event: "user_status" }, (payload) => {
                if (payload.payload.userId === partnerUser.id) {
                    setPartnerStatus(payload.payload.status);
                }
            })
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [fetchMessages, partnerUser.id]);

    const sendUserStatus = useCallback(
        (status: UserActionStatus) => {
            const channel = supabase.channel("public:hq_changes");
            channel.send({
                type: "broadcast",
                event: "user_status",
                payload: { userId: localUser.id, status },
            });
        },
        [localUser.id]
    );

    const sendMessage = useCallback(
        async (text: string) => {
            const now = new Date();
            const timeString = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

            const { error } = await supabase.from("messages").insert([
                {
                    id: `msg_${Date.now()}`,
                    author_id: activeUserId,
                    text,
                    time: timeString,
                },
            ]);

            if (error) console.error("Error enviando mensaje:", error);
            sendUserStatus(null);
        },
        [activeUserId, sendUserStatus]
    );

    const deleteMessage = useCallback(async (messageId: string) => {
        await supabase.from("messages").delete().eq("id", messageId);
    }, []);

    const toggleReaction = useCallback(
        async (messageId: string, emoji: string) => {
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
                    { message_id: messageId, emoji, user_id: activeUserId },
                ]);
            }
        },
        [activeUserId]
    );

    const updateUser = useCallback(async (id: string, data: Partial<HqUser>) => {
        setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...data } : u)));
    }, []);

    const value = useMemo(
        () => ({
            users,
            messages,
            localUser,
            partnerUser,
            partnerStatus,
            sendUserStatus,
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
            partnerStatus,
            sendUserStatus,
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
    if (!context) throw new Error("useHq must be used within an HqProvider");
    return context;
}