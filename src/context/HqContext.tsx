import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
    type ReactNode,
} from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import {
    HQ_USERS,
    LOCAL_USER_ID,
    type HqMessage,
    type HqUser,
    type HqUserStatus,
} from "@/data/hqMockData";
import { formatMessageTime } from "@/lib/formatTime";
import { supabase } from "@/lib/supabase";

export type UserActionStatus = "typing" | "recording" | "uploading" | null;

const MEDIA_BUCKET = "hq-media";

interface DbUserRow {
    id: string;
    name: string;
    initial: string;
    color: string;
    status: string;
    timezone: string;
    city: string;
}

const VALID_COLORS = new Set<HqUser["color"]>(["lavender", "blush", "mint", "sky"]);

function mapDbUser(row: DbUserRow): HqUser {
    return {
        id: row.id,
        name: row.name,
        initial: row.initial,
        color: VALID_COLORS.has(row.color as HqUser["color"])
            ? (row.color as HqUser["color"])
            : "lavender",
        status: row.status === "sleeping" ? "sleeping" : "online",
        timeZone: row.timezone,
        city: row.city,
    };
}

interface HqContextType {
    users: HqUser[];
    messages: HqMessage[];
    localUser: HqUser;
    partnerUser: HqUser;
    partnerStatus: UserActionStatus;
    sendUserStatus: (status: UserActionStatus) => void;
    updateUser: (id: string, data: Partial<HqUser>) => Promise<void>;
    sendMessage: (text: string) => Promise<void>;
    uploadMedia: (file: File | Blob, fileName?: string) => Promise<string>;
    deleteMessage: (messageId: string) => Promise<void>;
    toggleReaction: (messageId: string, emoji: string) => Promise<void>;
    fetchMessages: () => Promise<void>;
}

const HqContext = createContext<HqContextType | undefined>(undefined);

export function HqProvider({ children }: { children: ReactNode }) {
    const [users, setUsers] = useState<HqUser[]>(HQ_USERS);
    const [messages, setMessages] = useState<HqMessage[]>([]);
    const [partnerStatus, setPartnerStatus] = useState<UserActionStatus>(null);
    const channelRef = useRef<RealtimeChannel | null>(null);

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
    const partnerIdRef = useRef(partnerUser.id);
    partnerIdRef.current = partnerUser.id;

    const fetchUsers = useCallback(async () => {
        const { data, error } = await supabase.from("users").select("*");
        if (error) {
            console.error("Error al cargar usuarios:", error);
            return;
        }

        if (!data || data.length === 0) {
            // Seed inicial si la tabla users aún está vacía
            const seedRows = HQ_USERS.map((u) => ({
                id: u.id,
                name: u.name,
                initial: u.initial,
                color: u.color,
                status: u.status,
                timezone: u.timeZone,
                city: u.city,
            }));
            const { error: seedError } = await supabase.from("users").upsert(seedRows);
            if (seedError) console.error("Error inicializando usuarios:", seedError);
            return;
        }

        setUsers((data as DbUserRow[]).map(mapDbUser));
    }, []);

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

    // Suscripción Realtime (tablas + broadcast + presence)
    useEffect(() => {
        void fetchUsers();
        void fetchMessages();

        const channel = supabase.channel("public:hq_changes", {
            config: {
                broadcast: { self: false },
                presence: { key: activeUserId },
            },
        });
        channelRef.current = channel;

        channel
            .on("postgres_changes", { event: "*", schema: "public", table: "messages" }, () => {
                void fetchMessages();
            })
            .on("postgres_changes", { event: "*", schema: "public", table: "reactions" }, () => {
                void fetchMessages();
            })
            .on("postgres_changes", { event: "*", schema: "public", table: "users" }, () => {
                void fetchUsers();
            })
            .on("broadcast", { event: "user_status" }, (payload) => {
                if (payload.payload.userId === partnerIdRef.current) {
                    setPartnerStatus(payload.payload.status);
                }
            })
            .on("presence", { event: "sync" }, () => {
                const state = channel.presenceState();
                setUsers((prev) =>
                    prev.map((u) => {
                        const isPresent = Boolean(state[u.id.toLowerCase()]?.length);
                        const nextStatus: HqUserStatus = isPresent ? "online" : "sleeping";
                        return u.status === nextStatus ? u : { ...u, status: nextStatus };
                    })
                );
            })
            .subscribe(async (status) => {
                if (status === "SUBSCRIBED") {
                    await channel.track({ user_id: activeUserId });
                }
            });

        return () => {
            channelRef.current = null;
            void supabase.removeChannel(channel);
        };
    }, [activeUserId, fetchMessages, fetchUsers]);

    const sendUserStatus = useCallback(
        (status: UserActionStatus) => {
            if (!channelRef.current) return;
            void channelRef.current.send({
                type: "broadcast",
                event: "user_status",
                payload: { userId: localUser.id, status },
            });
        },
        [localUser.id]
    );

    const uploadMedia = useCallback(
        async (file: File | Blob, fileName?: string): Promise<string> => {
            const rawName = fileName || (file instanceof File ? file.name : "audio.webm");
            const safeName = rawName.replace(/[^a-zA-Z0-9._-]/g, "_");
            const path = `${activeUserId}/${Date.now()}_${safeName}`;

            const { error: uploadError } = await supabase.storage
                .from(MEDIA_BUCKET)
                .upload(path, file, { upsert: false });

            if (uploadError) {
                throw new Error(uploadError.message);
            }

            const { data } = supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path);
            return data.publicUrl;
        },
        [activeUserId]
    );

    const sendMessage = useCallback(
        async (text: string) => {
            const { error } = await supabase.from("messages").insert([
                {
                    id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                    author_id: activeUserId,
                    text,
                    time: formatMessageTime(new Date()),
                },
            ]);

            if (error) console.error("Error enviando mensaje:", error);
            sendUserStatus(null);
        },
        [activeUserId, sendUserStatus]
    );

    const deleteMessage = useCallback(async (messageId: string) => {
        const { error } = await supabase.from("messages").delete().eq("id", messageId);
        if (error) console.error("Error borrando mensaje:", error);
    }, []);

    const toggleReaction = useCallback(
        async (messageId: string, emoji: string) => {
            const { data: existing, error: selectError } = await supabase
                .from("reactions")
                .select("*")
                .eq("message_id", messageId)
                .eq("emoji", emoji)
                .eq("user_id", activeUserId)
                .maybeSingle();

            if (selectError) {
                console.error("Error consultando reacción:", selectError);
                return;
            }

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

        const dbPatch: Record<string, string> = {};
        if (data.name !== undefined) dbPatch.name = data.name;
        if (data.initial !== undefined) dbPatch.initial = data.initial;
        if (data.color !== undefined) dbPatch.color = data.color;
        if (data.status !== undefined) dbPatch.status = data.status;
        if (data.timeZone !== undefined) dbPatch.timezone = data.timeZone;
        if (data.city !== undefined) dbPatch.city = data.city;

        if (Object.keys(dbPatch).length > 0) {
            const { error } = await supabase.from("users").update(dbPatch).eq("id", id);
            if (error) console.error("Error actualizando usuario:", error);
        }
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
            uploadMedia,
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
            uploadMedia,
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