import { useState, useRef, useEffect } from "react";
import { Send, Plus, Trash2, Bot, Loader2, ChevronLeft } from "lucide-react";
import { api, streamChat, type Message, type Conversation } from "@/lib/api";
import { useLang } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

export default function Chatbot() {
  const { lang, t } = useLang();
  const { toast } = useToast();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConvId, setActiveConvId] = useState<number | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [streamingText, setStreamingText] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => { loadConversations(); }, []);
  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, streamingText]);

  const loadConversations = async () => {
    const convs = await api.conversations().catch(() => []);
    setConversations(convs);
    if (convs.length > 0) loadMessages(convs[0].id);
    else startNewChat();
  };

  const loadMessages = async (convId: number) => {
    const conv = await api.conversation(convId).catch(() => null);
    if (conv) { setMessages(conv.messages || []); setActiveConvId(conv.id); }
  };

  const startNewChat = async () => {
    const conv = await api.createConversation("AgriBot Chat").catch(() => null);
    if (conv) { setConversations((prev) => [conv, ...prev]); setActiveConvId(conv.id); setMessages([]); }
  };

  const deleteConversation = async (id: number) => {
    await api.deleteConversation(id).catch(() => {});
    const remaining = conversations.filter((c) => c.id !== id);
    setConversations(remaining);
    if (activeConvId === id) {
      if (remaining.length > 0) loadMessages(remaining[0].id);
      else { startNewChat(); setMessages([]); setActiveConvId(null); }
    }
  };

  const sendMessage = async () => {
    if (!input.trim() || streaming || !activeConvId) return;
    const text = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { id: Date.now(), conversationId: activeConvId, role: "user", content: text, createdAt: new Date().toISOString() }]);
    setStreaming(true); setStreamingText("");
    let fullText = "";
    await streamChat(activeConvId, text, lang,
      (chunk) => { fullText += chunk; setStreamingText(fullText); },
      () => { setStreaming(false); setMessages((prev) => [...prev, { id: Date.now() + 1, conversationId: activeConvId, role: "assistant", content: fullText, createdAt: new Date().toISOString() }]); setStreamingText(""); },
      (err) => { setStreaming(false); setStreamingText(""); toast({ title: err, variant: "destructive" }); }
    );
  };

  const QUICK_QUESTIONS = [
    "What is PM-KISAN scheme?",
    "Best fertilizer for tomatoes?",
    "How to treat rice blast disease?",
    "Seasonal crops for winter in India?",
    "Organic pesticides for vegetables?",
    "How to improve soil health?",
  ];

  return (
    <div className="h-[calc(100vh-4rem)] flex bg-background">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? "w-64" : "w-0"} transition-all overflow-hidden bg-card border-r border-border flex flex-col`}>
        <div className="p-4 border-b border-border flex items-center justify-between">
          <h2 className="font-bold text-foreground flex items-center gap-2"><Bot className="w-5 h-5 text-primary" /> AgriBot</h2>
          <Button size="icon" variant="ghost" onClick={startNewChat} title="New Chat" data-testid="button-new-chat"><Plus className="w-4 h-4" /></Button>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {conversations.map((c) => (
            <div key={c.id} className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-colors group ${activeConvId === c.id ? "bg-primary/10 text-primary" : "hover:bg-accent text-foreground"}`} onClick={() => loadMessages(c.id)} data-testid={`conv-${c.id}`}>
              <Bot className="w-4 h-4 shrink-0" />
              <span className="flex-1 text-xs truncate">{c.title}</span>
              <button onClick={(e) => { e.stopPropagation(); deleteConversation(c.id); }} className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all" data-testid={`button-delete-conv-${c.id}`}>
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
        <div className="p-3 border-t border-border">
          <p className="text-xs text-muted-foreground text-center">AgriMarket AI Assistant</p>
        </div>
      </aside>

      {/* Main chat */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Chat header */}
        <div className="bg-card border-b border-border px-4 py-3 flex items-center gap-3">
          <Button size="icon" variant="ghost" onClick={() => setSidebarOpen(!sidebarOpen)} className="shrink-0 md:flex hidden">
            <ChevronLeft className={`w-4 h-4 transition-transform ${sidebarOpen ? "" : "rotate-180"}`} />
          </Button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="font-semibold text-foreground text-sm">AgriBot</p>
              <p className="text-xs text-green-500 flex items-center gap-1"><span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />Online</p>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 && !streaming && (
            <div className="flex flex-col items-center justify-center h-full text-center py-12">
              <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                <Bot className="w-12 h-12 text-primary" />
              </div>
              <h2 className="text-2xl font-bold text-foreground mb-2">Hello! I'm AgriBot 🌱</h2>
              <p className="text-muted-foreground max-w-md mb-8">I can help you with crop cultivation, soil health, plant diseases, government schemes, market prices, and more!</p>
              <div className="grid grid-cols-2 gap-2 max-w-lg w-full">
                {QUICK_QUESTIONS.map((q) => (
                  <button key={q} onClick={() => setInput(q)} className="text-left p-3 bg-card border border-card-border rounded-xl text-sm hover:border-primary hover:bg-accent/50 transition-colors" data-testid={`quick-question-${q.slice(0, 10)}`}>
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m) => (
            <div key={m.id} className={`flex gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${m.role === "user" ? "bg-primary text-white text-xs font-bold" : "bg-primary/10"}`}>
                {m.role === "user" ? "U" : <Bot className="w-4 h-4 text-primary" />}
              </div>
              <div className={`max-w-[75%] rounded-2xl px-4 py-3 text-sm ${m.role === "user" ? "bg-primary text-white rounded-tr-none" : "bg-card border border-card-border rounded-tl-none"}`}>
                <pre className="whitespace-pre-wrap font-sans leading-relaxed">{m.content}</pre>
                <p className={`text-xs mt-1 ${m.role === "user" ? "text-white/60" : "text-muted-foreground"}`}>
                  {new Date(m.createdAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                </p>
              </div>
            </div>
          ))}

          {streaming && (
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4 text-primary" />
              </div>
              <div className="max-w-[75%] rounded-2xl rounded-tl-none px-4 py-3 text-sm bg-card border border-card-border">
                {streamingText ? (
                  <pre className="whitespace-pre-wrap font-sans leading-relaxed">{streamingText}</pre>
                ) : (
                  <div className="flex gap-1 items-center py-1">
                    <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                    <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                    <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                )}
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="border-t border-border bg-card p-4">
          <div className="flex gap-3 max-w-4xl mx-auto">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
              placeholder={t("typeMessage")}
              rows={1}
              className="flex-1 resize-none bg-background border border-input rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-colors min-h-12 max-h-32"
              data-testid="chatbot-input"
              style={{ height: "auto" }}
            />
            <Button onClick={sendMessage} disabled={streaming || !input.trim()} className="h-12 w-12 rounded-xl shrink-0" data-testid="button-send">
              {streaming ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground text-center mt-2">AgriBot can make mistakes. Verify important information.</p>
        </div>
      </div>
    </div>
  );
}
