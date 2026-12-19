import { useState } from "react";
import { Mic, MicOff, PhoneOff, Video, VideoOff } from "lucide-react";
import { toast } from "sonner";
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

const CallOverlay = ({ onClose }: { onClose: () => void }) => {
    const { partnerUser } = useHq();
    const [isMuted, setIsMuted] = useState(false);
    const [isVideoOff, setIsVideoOff] = useState(false);

    return (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-slate-950/80 p-6 backdrop-blur-xl">
            <div className="text-center">
                <p className="font-display text-xs font-semibold uppercase tracking-wider text-hq-lavender">
                    Llamada privada en curso
                </p>
                <p className="font-display text-lg font-bold text-white mt-1">
                    Hablando con {partnerUser.name}
                </p>
            </div>

            <div className="flex w-full max-w-2xl flex-1 items-center justify-center gap-4 py-6">
                <div className="relative flex h-full w-full items-center justify-center rounded-3xl border border-white/10 bg-white/5 shadow-2xl overflow-hidden">
                    {!isVideoOff ? (
                        <div className="flex flex-col items-center gap-2 text-white/70">
                            <Video className="h-10 w-10 animate-pulse text-hq-lavender-strong" />
                            <span className="text-xs font-medium">Transmitiendo video en directo...</span>
                        </div>
                    ) : (
                        <div className={`flex h-24 w-24 items-center justify-center rounded-full text-3xl font-bold text-white shadow-glow animate-pulse ${AVATAR_BG[partnerUser.color]}`}>
                            {partnerUser.initial}
                        </div>
                    )}
                </div>
            </div>

            <div className="flex items-center gap-4 rounded-3xl bg-white/15 px-6 py-3 backdrop-blur-md border border-white/10">
                <button
                    type="button"
                    onClick={() => setIsMuted(!isMuted)}
                    className={`rounded-2xl p-3 transition-all ${
                        isMuted ? "bg-rose-500 text-white" : "bg-white/20 text-white hover:bg-white/30"
                    }`}
                >
                    {isMuted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
                </button>

                <button
                    type="button"
                    onClick={() => setIsVideoOff(!isVideoOff)}
                    className={`rounded-2xl p-3 transition-all ${
                        isVideoOff ? "bg-rose-500 text-white" : "bg-white/20 text-white hover:bg-white/30"
                    }`}
                >
                    {isVideoOff ? <VideoOff className="h-5 w-5" /> : <Video className="h-5 w-5" />}
                </button>

                <button
                    type="button"
                    onClick={onClose}
                    className="rounded-2xl bg-rose-600 p-3 text-white transition-all hover:bg-rose-700 hover:scale-105"
                >
                    <PhoneOff className="h-5 w-5" />
                </button>
            </div>
        </div>
    );
};

const ChatView = () => {
    const { messages, sendMessage, uploadMedia, partnerUser, partnerStatus } = useHq();
    const [isCallActive, setIsCallActive] = useState(false);

    const lastMessageId = messages.length > 0 ? messages[messages.length - 1].id : undefined;
    const scrollRef = useAutoScroll<HTMLDivElement>(lastMessageId);

    const handleSendPayload = async (text: string, file?: File, audioBlob?: Blob) => {
        let content = text;

        try {
            if (file) {
                const fileUrl = await uploadMedia(file, file.name);
                if (file.type.startsWith("image/")) {
                    content = `[IMAGE]:${fileUrl}`;
                } else if (file.type.startsWith("video/")) {
                    content = `[VIDEO]:${fileUrl}`;
                } else {
                    content = `[FILE]:${file.name}|${fileUrl}`;
                }
            } else if (audioBlob) {
                const audioUrl = await uploadMedia(audioBlob, "nota_voz.webm");
                content = `[AUDIO]:${audioUrl}`;
            }
        } catch (err) {
            const msg = err instanceof Error ? err.message : "Error desconocido";
            toast.error(`No se pudo subir el archivo a Supabase Storage (${msg}). Crea el bucket público "hq-media".`);
            return;
        }

        if (!content) return;
        await sendMessage(content);
    };

    const getStatusText = () => {
        if (partnerStatus === "typing") return `${partnerUser.name} está escribiendo...`;
        if (partnerStatus === "recording") return `${partnerUser.name} está grabando un audio... 🎙️`;
        if (partnerStatus === "uploading") return `${partnerUser.name} está adjuntando un archivo... 📁`;
        return null;
    };

    const statusText = getStatusText();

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

            {/* Status Estilo Discord encima del Input */}
            <div className="h-5 px-3 pt-1 text-[11px] font-semibold text-hq-ink/60">
                {statusText && (
                    <span className="flex items-center gap-1.5 animate-fade-in-up">
                        <span className="h-1.5 w-1.5 rounded-full bg-hq-lavender-strong animate-ping" />
                        {statusText}
                    </span>
                )}
            </div>

            <ChatComposer
                onSend={handleSendPayload}
                onStartCall={() => setIsCallActive(true)}
            />

            {isCallActive && <CallOverlay onClose={() => setIsCallActive(false)} />}
        </section>
    );
};

export default ChatView;