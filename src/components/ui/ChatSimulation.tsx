"use client";

import { useEffect, useState, useRef } from "react";
import styles from "./ChatAnimation.module.css";
import { ShieldAlert, Shield, Mic, Camera, Smile } from "lucide-react";

interface Message {
    id: number;
    sender: "me" | "other";
    content: React.ReactNode;
}

export default function ChatSimulation() {
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputValue, setInputValue] = useState("");
    const [showTyping, setShowTyping] = useState(false);
    const [isInputting, setIsInputting] = useState(true);

    const chatMainRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (chatMainRef.current) {
            chatMainRef.current.scrollTo({
                top: chatMainRef.current.scrollHeight,
                behavior: "smooth"
            });
        }
    }, [messages, showTyping, inputValue]);

    useEffect(() => {
        let mounted = true;

        const runSequence = async () => {
            const textToType = "Min, tolong cek no ini penipu bukan ya? 08123456789";

            await new Promise(r => setTimeout(r, 1000));
            if (!mounted) return;

            for (let i = 0; i <= textToType.length; i++) {
                setInputValue(textToType.substring(0, i));
                await new Promise(r => setTimeout(r, 40 + Math.random() * 40));
                if (!mounted) return;
            }

            await new Promise(r => setTimeout(r, 500));
            if (!mounted) return;

            setInputValue("");
            setIsInputting(false);
            setMessages([{ id: 1, sender: "me", content: textToType }]);

            setShowTyping(true);
            await new Promise(r => setTimeout(r, 1500));
            if (!mounted) return;

            setShowTyping(false);
            setMessages(prev => [...prev, {
                id: 2,
                sender: "other",
                content: (
                    <>
                        <span className="block font-bold text-slate-500 mb-1 text-xs">WA Shield Bot</span>
                        Sedang menganalisis nomor `08123456789`... 🔍
                    </>
                )
            }]);

            await new Promise(r => setTimeout(r, 1500));
            if (!mounted) return;

            setShowTyping(true);
            await new Promise(r => setTimeout(r, 1200));
            if (!mounted) return;

            setShowTyping(false);
            setMessages(prev => [...prev, {
                id: 3,
                sender: "other",
                content: (
                    <div className="space-y-2">
                        <span className="block font-bold text-slate-500 mb-1 text-xs">WA Shield Bot</span>
                        <div className="flex items-center gap-2 text-red-600 font-bold mb-2">
                            <ShieldAlert size={16} /> Waspada! Nomor Terindikasi Berbahaya
                        </div>
                        <p>Nomor ini terdeteksi di <b>Pantauan Komunitas</b> kami sebanyak 12 kali. Kategori: <b>Penipuan E-Commerce</b>.</p>
                        <p className="text-xs text-slate-500 bg-slate-50 p-2 rounded border border-slate-100 italic mt-2">
                            &quot;Hati-hati, ini penipu bilang jualan handphone murah tapi setelah ditransfer hilang.&quot; - Pelapor Anonim
                        </p>
                    </div>
                )
            }]);

            // Reset sequence after 5 seconds to run continuously
            await new Promise(r => setTimeout(r, 10000));
            if (!mounted) return;

            setMessages([]);
            setIsInputting(true);
            runSequence();
        };

        runSequence();

        return () => { mounted = false; };
    }, []);

    return (
        <div className={styles.chat_wrap}>
            {/* WA Header */}
            <div className="flex items-center gap-4 bg-[#075E54] p-4 text-white shadow-md relative z-10 w-full shrink-0">
                <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center border-2 border-emerald-400">
                    <Shield className="text-[#075E54]" size={20} />
                </div>
                <div>
                    <h4 className="font-bold text-base leading-tight">WA Shield Bot</h4>
                    <p className="text-xs text-emerald-100 flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse"></span> Online
                    </p>
                </div>
            </div>

            <div className={styles.chat_main} ref={chatMainRef}>
                {messages.map((m) => (
                    <div key={m.id} className={`${styles.chat_row} ${m.sender === "me" ? styles.chat_me : styles.chat_other}`}>
                        <div className={styles.chat_text_main}>
                            {m.content}
                        </div>
                    </div>
                ))}

                {showTyping && (
                    <div className={`${styles.chat_row} ${styles.chat_other}`}>
                        <div className={styles.typing_gif}>
                            <img src="https://raw.githubusercontent.com/reachtokish/typing-animation/master/giphy.gif" alt="typing" />
                        </div>
                    </div>
                )}
            </div>

            {isInputting ? (
                <div className={styles.chat_input_wrap}>
                    <div className={styles.chat_input_pill}>
                        <Smile className="text-slate-400 shrink-0" size={24} />
                        <div className="flex-grow overflow-hidden text-ellipsis">
                            <span>{inputValue}<span className={styles.typed_cursor}>|</span></span>
                        </div>
                        <Camera className="text-slate-400 shrink-0" size={24} />
                    </div>
                    <div className="w-12 h-12 rounded-full bg-[#00a884] flex items-center justify-center text-white shadow-md shrink-0">
                        <Mic size={24} />
                    </div>
                </div>
            ) : (
                <div className={`${styles.chat_input_wrap} ${styles.chat_input_wrap_closed}`}>
                    <div className={`${styles.chat_input_pill} w-full justify-center`}>
                        <span className="text-sm">Sesi analisis selesai.</span>
                    </div>
                </div>
            )}
        </div>
    );
}
