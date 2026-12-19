import { useState, useRef, type FormEvent, type DragEvent } from "react";
import { Image as ImageIcon, Mic, Send, Video, Square, X, Paperclip, FileText } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useHq } from "@/context/HqContext";

interface ChatComposerProps {
    onSend: (text: string, file?: File, audioBlob?: Blob) => Promise<void> | void;
    onStartCall?: () => void;
}

const ICON_BUTTON =
    "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-hq-ink/60 transition-all hover:-translate-y-0.5 hover:bg-white/60";

const ChatComposer = ({ onSend, onStartCall }: ChatComposerProps) => {
    const { sendUserStatus } = useHq();
    const [draft, setDraft] = useState("");
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [isRecording, setIsRecording] = useState(false);
    const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
    const [showMenu, setShowMenu] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const [audioVolume, setAudioVolume] = useState<number[]>([15, 30, 45, 20, 35]);

    const fileInputRef = useRef<HTMLInputElement>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    const audioContextRef = useRef<AudioContext | null>(null);
    const animFrameRef = useRef<number | null>(null);
    const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const canSend = draft.trim().length > 0 || selectedFile !== null || audioBlob !== null;

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setDraft(e.target.value);
        sendUserStatus("typing");

        if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = setTimeout(() => {
            sendUserStatus(null);
        }, 2000);
    };

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;
            audioChunksRef.current = [];

            const audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
            audioContextRef.current = audioCtx;
            const analyser = audioCtx.createAnalyser();
            const source = audioCtx.createMediaStreamSource(stream);
            source.connect(analyser);
            analyser.fftSize = 32;

            const dataArray = new Uint8Array(analyser.frequencyBinCount);
            const updateVolume = () => {
                analyser.getByteFrequencyData(dataArray);
                const bars = Array.from(dataArray.slice(0, 7)).map((val) => Math.max(10, (val / 255) * 40));
                setAudioVolume(bars);
                animFrameRef.current = requestAnimationFrame(updateVolume);
            };
            updateVolume();

            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) audioChunksRef.current.push(event.data);
            };

            mediaRecorder.onstop = () => {
                const blob = new Blob(audioChunksRef.current, { type: "audio/webm" });
                setAudioBlob(blob);
                stream.getTracks().forEach((track) => track.stop());
                if (audioContextRef.current) audioContextRef.current.close();
                if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
                sendUserStatus(null);
            };

            mediaRecorder.start(100);
            setIsRecording(true);
            sendUserStatus("recording");
        } catch (err) {
            console.error("Micrófono no accesible:", err);
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
        }
    };

    const handleDragOver = (e: DragEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = () => setIsDragging(false);

    const handleDrop = (e: DragEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            setSelectedFile(e.dataTransfer.files[0]);
            sendUserStatus("uploading");
        }
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!canSend) return;

        void onSend(draft.trim(), selectedFile || undefined, audioBlob || undefined);
        setDraft("");
        setSelectedFile(null);
        setAudioBlob(null);
        sendUserStatus(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    return (
        <form
            onSubmit={handleSubmit}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className="relative mt-1 flex flex-col gap-2"
        >
            {isDragging && (
                <div className="absolute inset-0 z-30 flex items-center justify-center rounded-2xl border-2 border-dashed border-hq-lavender-strong bg-white/90 backdrop-blur-md">
                    <p className="font-display text-sm font-bold text-hq-lavender-strong animate-bounce">
                        ¡Suéltalo aquí para enviarlo! 📑
                    </p>
                </div>
            )}

            {showMenu && (
                <div className="absolute bottom-14 left-2 z-20 flex gap-2 rounded-2xl bg-white/80 p-2 shadow-2xl backdrop-blur-xl animate-fade-in-up">
                    <button
                        type="button"
                        onClick={() => {
                            setShowMenu(false);
                            if (fileInputRef.current) {
                                fileInputRef.current.accept = "image/*,video/*";
                                fileInputRef.current.click();
                            }
                        }}
                        className="flex items-center gap-2 rounded-xl bg-purple-50 px-3 py-2 text-xs font-semibold text-purple-700 hover:bg-purple-100"
                    >
                        <ImageIcon className="h-4 w-4" /> Foto / Video
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            setShowMenu(false);
                            if (fileInputRef.current) {
                                fileInputRef.current.accept = ".pdf,.doc,.docx,.zip,.txt";
                                fileInputRef.current.click();
                            }
                        }}
                        className="flex items-center gap-2 rounded-xl bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                    >
                        <FileText className="h-4 w-4" /> Documento
                    </button>
                </div>
            )}

            {(selectedFile || audioBlob) && (
                <div className="flex items-center gap-2 rounded-2xl bg-white/60 px-3 py-1.5 text-xs text-hq-ink backdrop-blur-md">
                    {selectedFile && (
                        <span className="flex items-center gap-1.5 font-medium truncate">
                            <Paperclip className="h-4 w-4 text-hq-lavender-strong" /> {selectedFile.name}
                        </span>
                    )}
                    {audioBlob && (
                        <span className="flex items-center gap-1.5 font-medium text-emerald-600">
                            <Mic className="h-4 w-4" /> Nota de voz lista para enviar
                        </span>
                    )}
                    <button
                        type="button"
                        onClick={() => {
                            setSelectedFile(null);
                            setAudioBlob(null);
                            if (fileInputRef.current) fileInputRef.current.value = "";
                            sendUserStatus(null);
                        }}
                        className="ml-auto rounded-lg p-1 hover:bg-black/5"
                    >
                        <X className="h-3.5 w-3.5 text-hq-ink/60" />
                    </button>
                </div>
            )}

            <div className="flex items-center gap-2">
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={(e) => {
                        if (e.target.files?.[0]) {
                            setSelectedFile(e.target.files[0]);
                            sendUserStatus("uploading");
                        }
                    }}
                    className="hidden"
                />

                <div className="glass-panel flex flex-1 items-center gap-1 rounded-2xl p-1.5">
                    <button
                        type="button"
                        onClick={() => setShowMenu((prev) => !prev)}
                        title="Adjuntar archivo"
                        className={`${ICON_BUTTON} hover:text-hq-lavender-strong`}
                    >
                        <Paperclip className="h-[18px] w-[18px]" strokeWidth={2.2} />
                    </button>

                    {isRecording ? (
                        <div className="flex flex-1 items-center gap-2 px-2">
                            <span className="text-xs font-bold text-rose-500 animate-pulse">
                                Grabando audio...
                            </span>
                            <div className="flex h-6 flex-1 items-center gap-1">
                                {audioVolume.map((h, i) => (
                                    <div
                                        key={i}
                                        style={{ height: `${h}px` }}
                                        className="w-1 rounded-full bg-rose-500 transition-all duration-75"
                                    />
                                ))}
                            </div>
                        </div>
                    ) : (
                        <Input
                            value={draft}
                            onChange={handleInputChange}
                            placeholder="Escribe un mensajito tierno…"
                            aria-label="Mensaje"
                            autoComplete="off"
                            className="min-w-0 flex-1 border-0 bg-transparent px-1 font-body text-[14px] text-hq-ink placeholder:text-hq-ink/40 focus-visible:ring-0 focus-visible:ring-offset-0"
                        />
                    )}

                    <button
                        type="button"
                        onClick={isRecording ? stopRecording : startRecording}
                        title={isRecording ? "Detener grabación" : "Nota de voz"}
                        className={`${ICON_BUTTON} ${
                            isRecording ? "bg-rose-500/20 text-rose-600" : "hover:text-hq-blush-strong"
                        }`}
                    >
                        {isRecording ? (
                            <Square className="h-[18px] w-[18px] fill-current" />
                        ) : (
                            <Mic className="h-[18px] w-[18px]" strokeWidth={2.2} />
                        )}
                    </button>

                    <button
                        type="submit"
                        disabled={!canSend}
                        aria-label="Enviar mensaje"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-hq-lavender-strong to-hq-lavender text-white shadow-glass transition-all hover:-translate-y-0.5 hover:shadow-glow disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0"
                    >
                        <Send className="h-[18px] w-[18px]" strokeWidth={2.2} />
                    </button>
                </div>

                <button
                    type="button"
                    onClick={onStartCall}
                    title="Llamada / Stream"
                    className="flex h-[42px] shrink-0 items-center gap-2 rounded-2xl bg-gradient-to-br from-hq-blush-strong to-hq-lavender-strong px-3 font-display text-[13px] font-bold text-white shadow-glass transition-all hover:-translate-y-0.5 hover:shadow-glow"
                >
                    <Video className="h-[18px] w-[18px]" strokeWidth={2.3} />
                    <span className="hidden sm:inline">Llamada</span>
                </button>
            </div>
        </form>
    );
};

export default ChatComposer;