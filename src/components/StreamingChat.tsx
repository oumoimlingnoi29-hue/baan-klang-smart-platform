import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Bot, User, ChevronRight, Copy, Check, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import ReactMarkdown from "react-markdown";
import ReferenceViewer from "./ReferenceViewer";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  citations?: Citation[];
}

export interface Citation {
  docName: string;
  year?: string;
  page?: string;
  section?: string;
  quote?: string;
}

interface StreamingChatProps {
  toolName: string;
  toolDesc: string;
  toolIcon: React.ElementType;
  suggestions?: string[];
  sampleResponse?: string;
  sampleCitations?: Citation[];
  messages: ChatMessage[];
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  placeholder?: string;
}

const StreamingChat = ({
  toolName,
  toolDesc,
  toolIcon: ToolIcon,
  suggestions = [],
  sampleResponse,
  sampleCitations,
  messages,
  setMessages,
  placeholder = "พิมพ์คำถาม...",
}: StreamingChatProps) => {
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [selectedCitations, setSelectedCitations] = useState<Citation[] | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = (text?: string) => {
    const msg = text || input;
    if (!msg.trim() || isStreaming) return;
    const userMsg: ChatMessage = { role: "user", content: msg };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsStreaming(true);

    const fullResponse = sampleResponse || `🔍 **สรุป**: น้องฝ้ายคำกำลังค้นหาข้อมูลจากเอกสารระเบียบ...\n\nสำหรับคำถาม "${msg}" — ขณะนี้ระบบอยู่ในโหมด Demo\n\n**หน่วยงานเจ้าภาพ**: กรุณาติดต่อกองที่เกี่ยวข้อง\n\n📚 **แหล่งอ้างอิง**: รอเชื่อมต่อ Knowledge Base`;
    const citations = sampleCitations || [];

    let currentText = "";
    const chars = fullResponse.split("");
    let i = 0;

    setMessages((prev) => [...prev, { role: "assistant", content: "", citations }]);

    const interval = setInterval(() => {
      if (i < chars.length) {
        currentText += chars[i];
        setMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = { role: "assistant", content: currentText, citations };
          return updated;
        });
        i++;
      } else {
        clearInterval(interval);
        setIsStreaming(false);
      }
    }, 6);
  };

  const handleCopy = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  return (
    <>
      {/* Tool header */}
      <div className="bg-card border-b border-border px-6 py-4 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center">
            <ToolIcon className="w-5 h-5 text-accent-foreground" />
          </div>
          <div>
            <h2 className="font-semibold text-foreground">{toolName}</h2>
            <p className="text-xs text-muted-foreground">{toolDesc}</p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 md:px-6 py-4 space-y-4">
        {messages.length === 0 && (
          <div className="flex-1 flex items-center justify-center h-full">
            <div className="text-center py-20">
              <div className="w-16 h-16 rounded-2xl bg-accent flex items-center justify-center mx-auto mb-4">
                <Bot className="w-8 h-8 text-accent-foreground" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">น้องฝ้ายคำ พร้อมช่วยเหลือ</h3>
              <p className="text-sm text-muted-foreground max-w-md">
                พิมพ์คำถามหรือรายละเอียดเพื่อเริ่มใช้งาน "{toolName}"
              </p>
              {suggestions.length > 0 && (
                <div className="mt-6 flex flex-wrap justify-center gap-2">
                  {suggestions.map((s) => (
                    <button
                      key={s}
                      onClick={() => handleSend(s)}
                      className="text-xs bg-accent text-accent-foreground rounded-full px-4 py-2 hover:bg-primary hover:text-primary-foreground transition-colors cursor-pointer flex items-center gap-1"
                    >
                      <ChevronRight className="w-3 h-3" /> {s}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        <AnimatePresence>
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className={`flex gap-3 ${msg.role === "user" ? "justify-end" : ""}`}
            >
              {msg.role === "assistant" && (
                <div className="w-8 h-8 rounded-lg bg-gov-gold flex items-center justify-center shrink-0 mt-1">
                  <Bot className="w-4 h-4 text-primary-foreground" />
                </div>
              )}
              <div className="max-w-2xl">
                <div
                  className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    msg.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "bg-card shadow-card text-foreground border border-border"
                  }`}
                >
                  {msg.role === "assistant" ? (
                    <div className="prose prose-sm max-w-none dark:prose-invert prose-headings:text-foreground prose-p:text-foreground prose-strong:text-foreground prose-li:text-foreground">
                      <ReactMarkdown>{msg.content}</ReactMarkdown>
                    </div>
                  ) : (
                    <span className="whitespace-pre-wrap">{msg.content}</span>
                  )}
                  {msg.role === "assistant" && isStreaming && i === messages.length - 1 && (
                    <span className="inline-block w-2 h-4 bg-gov-gold ml-1 animate-pulse rounded" />
                  )}
                </div>
                {/* Actions for assistant messages */}
                {msg.role === "assistant" && !isStreaming && msg.content && (
                  <div className="flex items-center gap-1 mt-1 ml-1">
                    <button
                      onClick={() => handleCopy(msg.content, i)}
                      className="text-muted-foreground hover:text-foreground p-1 rounded transition-colors"
                      title="คัดลอก"
                    >
                      {copiedIdx === i ? <Check className="w-3.5 h-3.5 text-gov-green" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                    {msg.citations && msg.citations.length > 0 && (
                      <button
                        onClick={() => setSelectedCitations(msg.citations!)}
                        className="text-muted-foreground hover:text-foreground p-1 rounded transition-colors flex items-center gap-1 text-xs"
                        title="ดูแหล่งอ้างอิง"
                      >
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
      </div>

      {/* Input */}
      <div className="bg-card border-t border-border px-4 md:px-6 py-4 shrink-0">
        <div className="flex gap-2 max-w-3xl mx-auto">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder={placeholder}
            className="flex-1 bg-muted rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-ring transition-all"
            disabled={isStreaming}
          />
          <Button
            onClick={() => handleSend()}
            disabled={!input.trim() || isStreaming}
            variant="hero"
            size="icon"
            className="rounded-xl w-12 h-12 shrink-0"
          >
            <Send className="w-5 h-5" />
          </Button>
        </div>
        <p className="text-center text-xs text-muted-foreground mt-2">
          น้องฝ้ายคำ ตอบตามเอกสารระเบียบ/กฎหมายที่มีในระบบเท่านั้น
        </p>
      </div>

      {/* Reference Viewer */}
      {selectedCitations && (
        <ReferenceViewer
          citations={selectedCitations}
          onClose={() => setSelectedCitations(null)}
        />
      )}
    </>
  );
};

export default StreamingChat;
