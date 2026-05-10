import { useState, useRef, useEffect } from "react";
import { Bot, X, Send, Loader2, Plus, Trash2 } from "lucide-react";
import { api, streamChat, type Message, type Conversation } from "@/lib/api";
import { useLang } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";

export default function FloatingChatBot() {
  const [open, setOpen] = useState(false);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConvId, setActiveConvId] = useState<number | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [streamingText, setStreamingText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { lang, t } = useLang();

  useEffect(() => {
    if (open) loadConversations();
  }, [open]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamingText]);

  const loadConversations = async () => {
    const convs = await api.conversations().catch(() => []);
    setConversations(convs);
    if (convs.length > 0 && !activeConvId) {
      loadMessages(convs[0].id);
      setActiveConvId(convs[0].id);
    } else if (convs.length === 0) {
      await startNewChat();
    }
  };

  const loadMessages = async (convId: number) => {
    const conv = await api.conversation(convId).catch(() => null);
    if (conv) setMessages(conv.messages || []);
    setActiveConvId(convId);
  };

  const startNewChat = async () => {
    const conv = await api.createConversation("AgriBot Chat").catch(() => null);
    if (conv) {
      setConversations((prev) => [conv, ...prev]);
      setActiveConvId(conv.id);
      setMessages([]);
    }
  };

  const deleteConversation = async (id: number) => {
    await api.deleteConversation(id).catch(() => {});
    const remaining = conversations.filter((c) => c.id !== id);
    setConversations(remaining);
    if (activeConvId === id) {
      if (remaining.length > 0) { loadMessages(remaining[0].id); } else { startNewChat(); }
    }
  };

  const sendMessage = async () => {
    if (!input.trim() || streaming || !activeConvId) return;
    const text = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { id: Date.now(), conversationId: activeConvId, role: "user", content: text, createdAt: new Date().toISOString() }]);
    setStreaming(true);
    setStreamingText("");

    await streamChat(
      activeConvId, text, lang,
      (chunk) => setStreamingText((prev) => prev + chunk),
      () => {
        setStreaming(false);
        setMessages((prev) => [...prev, { id: Date.now() + 1, conversationId: activeConvId, role: "assistant", content: streamingText || "", createdAt: new Date().toISOString() }]);
        setStreamingText("");
      },
      () => { setStreaming(false); setStreamingText(""); }
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-primary text-white rounded-full shadow-lg hover:shadow-xl flex items-center justify-center hover:scale-110 transition-all duration-200 group"
        data-testid="chatbot-toggle"
      >
        <Bot className="w-7 h-7" />
        <span className="absolute right-16 bg-card border border-border rounded-lg px-3 py-1 text-sm font-medium shadow-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap text-foreground">
          {t("chatbot")}
        </span>
      </button>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 w-96 max-w-[calc(100vw-2rem)] h-[560px] max-h-[80vh] bg-card border border-card-border rounded-2xl shadow-2xl flex flex-col overflow-hidden">
      {/* Header */}
      <div className="bg-primary px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2 text-white">
          <Bot className="w-5 h-5" />
          <div>
            <p className="font-semibold text-sm">AgriBot</p>
            <p className="text-xs text-white/80">Farming Assistant</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={startNewChat} className="text-white/80 hover:text-white transition-colors" title="New Chat" data-testid="chatbot-new">
            <Plus className="w-4 h-4" />
          </button>
          <button onClick={() => setOpen(false)} className="text-white/80 hover:text-white transition-colors" data-testid="chatbot-close">
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Conversations list (if multiple) */}
      {conversations.length > 1 && (
        <div className="border-b border-border bg-muted/50 px-3 py-2 flex gap-2 overflow-x-auto">
          {conversations.map((c) => (
            <div key={c.id} className={`flex items-center gap-1 shrink-0 px-2 py-1 rounded-lg text-xs cursor-pointer transition-colors ${activeConvId === c.id ? "bg-primary text-white" : "bg-card text-muted-foreground hover:bg-accent"}`}>
              <span onClick={() => loadMessages(c.id)} className="max-w-[80px] truncate">{c.title}</span>
              <button onClick={() => deleteConversation(c.id)} className="opacity-60 hover:opacity-100 ml-1"><Trash2 className="w-3 h-3" /></button>
            </div>
          ))}
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {messages.length === 0 && !streaming && (
          <div className="text-center mt-8">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
              <Bot className="w-7 h-7 text-primary" />
            </div>
            <p className="text-sm font-medium text-foreground">Hello! I'm AgriBot 🌱</p>
            <p className="text-xs text-muted-foreground mt-1">Ask me about crops, soil, diseases, government schemes, or market prices!</p>
            <div className="mt-3 flex flex-wrap gap-2 justify-center">
              {["Best crop for winter?", "PM-Kisan scheme details", "Tomato leaf disease?", "Fertilizer for rice?"].map((q) => (
                <button key={q} onClick={() => { setInput(q); }} className="text-xs bg-accent text-accent-foreground px-2 py-1 rounded-lg hover:bg-primary hover:text-white transition-colors">{q}</button>
              ))}
            </div>
          </div>
        )}
        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${m.role === "user" ? "bg-primary text-white rounded-tr-none" : "bg-muted text-foreground rounded-tl-none"}`}>
              <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">{m.content}</pre>
            </div>
          </div>
        ))}
        {streaming && (
          <div className="flex justify-start">
            <div className="max-w-[85%] rounded-2xl rounded-tl-none px-3 py-2 text-sm bg-muted text-foreground">
              {streamingText ? <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">{streamingText}</pre> : <Loader2 className="w-4 h-4 animate-spin text-primary" />}
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t border-border p-3 flex gap-2">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={t("typeMessage")}
          rows={1}
          className="flex-1 resize-none bg-muted border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-colors"
          data-testid="chatbot-input"
        />
        <Button size="icon" onClick={sendMessage} disabled={streaming || !input.trim()} className="rounded-xl h-9 w-9 shrink-0" data-testid="chatbot-send">
          {streaming ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        </Button>
      </div>
    </div>
  );
}
