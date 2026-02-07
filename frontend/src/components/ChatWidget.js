import React, { useState, useEffect, useRef, useCallback } from "react";
import { MessageCircle, X, Send, Minimize2 } from "lucide-react";
import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const ChatWidget = () => {
  const [open, setOpen] = useState(false);
  const [started, setStarted] = useState(false);
  const [roomId, setRoomId] = useState(() => localStorage.getItem("dj_chat_room") || "");
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const messagesEnd = useRef(null);

  const fetchMessages = useCallback(async () => {
    if (!roomId) return;
    try {
      const res = await axios.get(`${API}/chat/messages/${roomId}`);
      setMessages(res.data.messages || []);
    } catch (e) { console.error(e); }
  }, [roomId]);

  useEffect(() => {
    if (roomId && open) {
      fetchMessages();
      const interval = setInterval(fetchMessages, 3000);
      return () => clearInterval(interval);
    }
  }, [roomId, open, fetchMessages]);

  useEffect(() => {
    messagesEnd.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const startChat = async () => {
    if (!name.trim() || !input.trim()) return;
    try {
      const res = await axios.post(`${API}/chat/start`, {
        sender_name: name, sender_email: email, message: input, sender_type: "customer"
      });
      setRoomId(res.data.room_id);
      localStorage.setItem("dj_chat_room", res.data.room_id);
      setStarted(true);
      setInput("");
      fetchMessages();
    } catch (e) { console.error(e); }
  };

  const sendMessage = async () => {
    if (!input.trim() || !roomId) return;
    try {
      await axios.post(`${API}/chat/send`, {
        room_id: roomId, sender_name: name, message: input, sender_type: "customer"
      });
      setInput("");
      fetchMessages();
    } catch (e) { console.error(e); }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      started ? sendMessage() : startChat();
    }
  };

  if (!open) {
    return (
      <button data-testid="chat-widget-toggle" onClick={() => setOpen(true)}
        className="fixed bottom-6 right-24 z-[9999] bg-[#D4A853] text-[#2E0812] w-14 h-14 rounded-full flex items-center justify-center shadow-xl btn-glow hover:scale-110 transition-transform duration-300">
        <MessageCircle size={24} />
      </button>
    );
  }

  return (
    <div data-testid="chat-widget-panel" className="fixed bottom-6 right-6 z-[9999] w-[360px] max-w-[calc(100vw-48px)] bg-[#2E0812] border border-[#D4A853]/20 rounded-[24px] shadow-2xl flex flex-col overflow-hidden animate-fade-in-up" style={{ maxHeight: "500px" }}>
      <div className="flex items-center justify-between p-4 border-b border-[#D4A853]/10 bg-[#4A0F1E]">
        <div>
          <h4 className="font-['Playfair_Display'] text-sm text-[#E8DCD0]">Daniel Jubile</h4>
          <p className="text-[10px] text-[#D4A853]/60 tracking-wider">Live Support</p>
        </div>
        <button data-testid="chat-close-btn" onClick={() => setOpen(false)} className="text-[#E8DCD0]/50 hover:text-[#D4A853] transition-colors">
          <X size={18} />
        </button>
      </div>

      {!started && !roomId ? (
        <div className="p-5 flex flex-col gap-3">
          <p className="text-sm text-[#E8DCD0]/60 mb-1">Start a conversation with our team</p>
          <input data-testid="chat-name-input" value={name} onChange={e => setName(e.target.value)}
            placeholder="Your name" className="bg-[#5B1B29] border border-[#D4A853]/15 text-[#E8DCD0] placeholder:text-[#E8DCD0]/25 rounded-[16px] px-4 py-3 text-sm outline-none focus:border-[#D4A853]/40" />
          <input data-testid="chat-email-input" value={email} onChange={e => setEmail(e.target.value)}
            placeholder="Email (optional)" className="bg-[#5B1B29] border border-[#D4A853]/15 text-[#E8DCD0] placeholder:text-[#E8DCD0]/25 rounded-[16px] px-4 py-3 text-sm outline-none focus:border-[#D4A853]/40" />
          <input data-testid="chat-first-message" value={input} onChange={e => setInput(e.target.value)} onKeyDown={handleKeyPress}
            placeholder="Type your message..." className="bg-[#5B1B29] border border-[#D4A853]/15 text-[#E8DCD0] placeholder:text-[#E8DCD0]/25 rounded-[16px] px-4 py-3 text-sm outline-none focus:border-[#D4A853]/40" />
          <button data-testid="chat-start-btn" onClick={startChat}
            className="bg-[#D4A853] text-[#2E0812] rounded-full py-3 text-sm font-medium tracking-wider hover:bg-[#EACF8F] transition-colors duration-300">
            Start Chat
          </button>
        </div>
      ) : (
        <>
          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3" style={{ minHeight: "250px" }}>
            {messages.map(m => (
              <div key={m.id} className={`max-w-[80%] p-3 text-sm ${m.sender_type === "customer" ? "chat-bubble-customer self-end text-[#E8DCD0]" : "chat-bubble-admin self-start text-[#E8DCD0]"}`}>
                {m.sender_type !== "customer" && <p className="text-[10px] text-[#D4A853] mb-1 font-medium">Daniel Jubile</p>}
                <p className="leading-relaxed">{m.message}</p>
              </div>
            ))}
            <div ref={messagesEnd} />
          </div>
          <div className="p-3 border-t border-[#D4A853]/10 flex gap-2">
            <input data-testid="chat-message-input" value={input} onChange={e => setInput(e.target.value)} onKeyDown={handleKeyPress}
              placeholder="Type a message..." className="flex-1 bg-[#5B1B29] border border-[#D4A853]/15 text-[#E8DCD0] placeholder:text-[#E8DCD0]/25 rounded-full px-4 py-2.5 text-sm outline-none focus:border-[#D4A853]/40" />
            <button data-testid="chat-send-btn" onClick={sendMessage}
              className="bg-[#D4A853] text-[#2E0812] w-10 h-10 rounded-full flex items-center justify-center hover:bg-[#EACF8F] transition-colors duration-300">
              <Send size={16} />
            </button>
          </div>
        </>
      )}
    </div>
  );
};
