import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Send, Bot, User, ChevronRight, Copy, Check, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import ReactMarkdown from "react-markdown";
import ReferenceViewer from "@/components/ReferenceViewer";
import type { Citation } from "@/components/StreamingChat";

interface Message {
  role: "user" | "assistant";
  content: string;
  citations?: Citation[];
}

const quickButtons = [
  { label: "ร้านอาหาร/สุขอนามัย", query: "ร้านอาหารต้องมีใบอนุญาตอะไรบ้าง" },
  { label: "ความสะอาดและขยะ", query: "แจ้งขยะตกค้างต้องติดต่อที่ไหน" },
  { label: "การก่อสร้างและอาคาร", query: "ต่อเติมบ้านต้องขออนุญาตเทศบาลหรือไม่" },
  { label: "ภาษีที่ดิน", query: "ไม่ชำระภาษีที่ดินมีค่าปรับหรือไม่" },
  { label: "ภาษีป้าย", query: "ภาษีป้ายคำนวณอย่างไร" },
  { label: "เหตุรำคาญ", query: "เสียงดังหรือกลิ่นรบกวนจากเพื่อนบ้าน แจ้งเทศบาลได้อย่างไร" },
];

const sampleCitations: Citation[] = [
  { docName: "ระเบียบงานของแต่ละงานกองสวัสดิการสังคม", section: "ข้อ 1 — เบี้ยยังชีพผู้สูงอายุ" },
  { docName: "กฎหมายที่เกี่ยวข้องงานพัฒนารายได้", section: "ภาษีที่ดินและสิ่งปลูกสร้าง" },
  { docName: "เทศบัญญัติเทศบาลตำบลบ้านกลาง เรื่อง ตลาด", year: "2555" },
];

const CitizenChat = () => {
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [selectedCitations, setSelectedCitations] = useState<Citation[] | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [conversationId, setConversationId] = useState("");

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  const handleSend = async (text?: string) => {
    const msg = text || input;
    if (!msg.trim() || isStreaming) return;

    // Save the new user message
    setMessages((prev) => [...prev, { role: "user", content: msg }]);
    setInput("");
    setIsStreaming(true);

    // Initial empty assistant message for streaming
    setMessages((prev) => [...prev, { role: "assistant", content: "" }]);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: msg, stream: true }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Server Error: ${response.status} - ${errorText}`);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let accumulatedContent = "";

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split("\n");

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const dataStr = line.slice(6).trim();
              if (dataStr === "[DONE]") break;

              try {
                const data = JSON.parse(dataStr);
                if (data.text) {
                  accumulatedContent += data.text;
                  setMessages((prev) => {
                    const updated = [...prev];
                    const lastMsg = updated[updated.length - 1];
                    if (lastMsg && lastMsg.role === "assistant") {
                      lastMsg.content = accumulatedContent;
                    }
                    return updated;
                  });
                } else if (data.error) {
                  throw new Error(data.error);
                }
              } catch (e) {
                console.error("Parse Error:", e);
              }
            }
          }
        }
      }
    } catch (error: any) {
      console.error("Detailed Error:", error);
      const errorMsg = error.message || "Unknown error";
      const displayMsg = `ขออภัยค่ะ ระบบ AI ขัดข้องชั่วคราว \n\n(ข้อมูลความผิดพลาด: ${errorMsg})`;
      setMessages((prev) => {
        const updated = [...prev];
        const lastMsg = updated[updated.length - 1];
        if (lastMsg && lastMsg.role === "assistant") {
          lastMsg.content = displayMsg;
        }
        return updated;
      });
    } finally {
      setIsStreaming(false);
    }
  };

  const handleCopy = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gov-surface">
      {/* Header */}
      <div className="bg-gradient-gold shrink-0">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate("/")} className="text-primary-foreground/80 hover:text-primary-foreground transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
              <Bot className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-primary-foreground font-bold text-sm">น้องฝ้ายคำ</h1>
              <p className="text-primary-foreground/70 text-xs">ผู้ช่วยอัจฉริยะ เทศบาลตำบลบ้านกลาง</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setMessages([]);
              setConversationId("");
            }}
            className="text-primary-foreground/80 hover:text-primary-foreground hover:bg-white/10 text-xs gap-1"
          >
            ล้างการสนทนา
          </Button>
        </div>
      </div>

      {/* Chat */}
      <main ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 max-w-2xl mx-auto w-full space-y-4">
        {messages.length === 0 && (
          <div className="text-center py-12">
            <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.5 }}>
              <div className="w-20 h-20 rounded-2xl bg-gradient-gold flex items-center justify-center mx-auto mb-4 shadow-elevated">
                <Bot className="w-10 h-10 text-primary-foreground" />
              </div>
              <h2 className="text-xl font-bold text-foreground mb-2">สวัสดีค่ะ 🙏</h2>
              <p className="text-muted-foreground text-sm mb-6">
                น้องฝ้ายคำ ผู้ช่วยอัจฉริยะของเทศบาลตำบลบ้านกลาง<br />
                สอบถามเรื่องระเบียบ สิทธิ์ สวัสดิการ ภาษี ค่าธรรมเนียม ได้เลยค่ะ
              </p>
            </motion.div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-w-lg mx-auto">
              {quickButtons.map((b) => (
                <button
                  key={b.label}
                  onClick={() => handleSend(b.query)}
                  className="text-xs bg-card shadow-card text-foreground rounded-xl px-3 py-3 hover:bg-accent transition-colors cursor-pointer flex items-center gap-1.5 border border-border text-left"
                >
                  <ChevronRight className="w-3 h-3 text-gov-gold shrink-0" />
                  <span>{b.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <AnimatePresence>
          {messages.map((msg, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`flex gap-3 ${msg.role === "user" ? "justify-end" : ""}`}>
              {msg.role === "assistant" && (
                <div className="w-8 h-8 rounded-lg bg-gov-gold flex items-center justify-center shrink-0 mt-1">
                  <Bot className="w-4 h-4 text-primary-foreground" />
                </div>
              )}
              <div className="max-w-lg">
                <div className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${msg.role === "user" ? "bg-primary text-primary-foreground" : "bg-card shadow-card text-foreground border border-border"}`}>
                  {msg.role === "assistant" ? (
                    <div className="prose prose-sm max-w-none dark:prose-invert min-h-[1.5em]">
                      {msg.content ? (
                        <ReactMarkdown
                          components={{
                            h3: ({ node, ...props }) => <h3 className="text-gov-gold font-bold text-base mt-4 mb-2 border-b border-gov-gold/20 pb-1" {...props} />,
                            strong: ({ node, ...props }) => <strong className="text-primary font-bold" {...props} />,
                            p: ({ node, ...props }) => <p className="mb-3 last:mb-0 leading-relaxed" {...props} />,
                            ul: ({ node, ...props }) => <ul className="list-disc pl-4 mb-3 space-y-1" {...props} />,
                            ol: ({ node, ...props }) => <ol className="list-decimal pl-4 mb-3 space-y-1" {...props} />,
                            li: ({ node, ...props }) => <li className="pl-1" {...props} />,
                          }}
                        >
                          {msg.content}
                        </ReactMarkdown>
                      ) : (
                        isStreaming && i === messages.length - 1 && (
                          <div className="flex gap-1 items-center py-2 h-6">
                            <motion.span animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0 }} className="w-1.5 h-1.5 bg-gov-gold rounded-full" />
                            <motion.span animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }} className="w-1.5 h-1.5 bg-gov-gold rounded-full" />
                            <motion.span animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }} className="w-1.5 h-1.5 bg-gov-gold rounded-full" />
                          </div>
                        )
                      )}
                    </div>
                  ) : (
                    <span className="whitespace-pre-wrap">{msg.content}</span>
                  )}
                  {msg.role === "assistant" && isStreaming && i === messages.length - 1 && msg.content && (
                    <span className="inline-block w-2 h-4 bg-gov-gold ml-1 animate-pulse rounded" />
                  )}
                </div>
                {msg.role === "assistant" && !isStreaming && msg.content && (
                  <div className="flex items-center gap-1 mt-1 ml-1">
                    <button onClick={() => handleCopy(msg.content, i)} className="text-muted-foreground hover:text-foreground p-1 rounded transition-colors">
                      {copiedIdx === i ? <Check className="w-3.5 h-3.5 text-gov-green" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                    {msg.citations && msg.citations.length > 0 && (
                      <button onClick={() => setSelectedCitations(msg.citations!)} className="text-muted-foreground hover:text-foreground p-1 rounded transition-colors flex items-center gap-1 text-xs">
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>อ้างอิง ({msg.citations.length})</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
              {msg.role === "user" && (
                <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shrink-0 mt-1">
                  <User className="w-4 h-4 text-primary-foreground" />
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </main>

      {/* Input */}
      <div className="bg-card border-t border-border px-4 py-4 shrink-0">
        <div className="flex gap-2 max-w-2xl mx-auto">
          <input type="text" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleSend()} placeholder="สอบถาม น้องฝ้ายคำ..." className="flex-1 bg-muted rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-ring transition-all" disabled={isStreaming} />
          <Button onClick={() => handleSend()} disabled={!input.trim() || isStreaming} variant="gold" size="icon" className="rounded-xl w-12 h-12 shrink-0"><Send className="w-5 h-5" /></Button>
        </div>
      </div>

      {selectedCitations && <ReferenceViewer citations={selectedCitations} onClose={() => setSelectedCitations(null)} />}
    </div>
  );
};

export default CitizenChat;
