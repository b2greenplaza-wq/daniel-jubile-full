import React, { useState, useEffect, useCallback, useRef } from "react";
import { AdminLayout } from "./AdminDashboard";
import { useAuth } from "@/context/AuthContext";
import { Send, MessageCircle } from "lucide-react";
import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function AdminChat() {
  const { token } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [activeRoom, setActiveRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [lastNotified, setLastNotified] = useState({});
  const messagesEnd = useRef(null);
  const headers = { Authorization: `Bearer ${token}` };

  const fetchRooms = useCallback(async () => {
    try {
      const res = await axios.get(`${API}/chat/rooms`, { headers });
      const newRooms = res.data.rooms || [];
      // Browser notification for new unread messages
      newRooms.forEach(room => {
        if (room.unread_admin > 0 && room.updated_at !== lastNotified[room.id]) {
          if (Notification.permission === "granted" && document.hidden) {
            new Notification("Daniel Jubile - New Message", {
              body: `${room.customer_name}: ${room.last_message}`,
              icon: "/favicon.ico"
            });
          }
          setLastNotified(prev => ({ ...prev, [room.id]: room.updated_at }));
        }
      });
      setRooms(newRooms);
    } catch (e) { console.error(e); }
  }, [token, lastNotified]);

  const fetchMessages = useCallback(async () => {
    if (!activeRoom) return;
    try {
      const res = await axios.get(`${API}/chat/messages/${activeRoom}`);
      setMessages(res.data.messages || []);
      // Mark as read
      await axios.put(`${API}/chat/rooms/${activeRoom}/read`, {}, { headers });
    } catch (e) { console.error(e); }
  }, [activeRoom, token]);

  useEffect(() => {
    // Request notification permission
    if (Notification.permission === "default") {
      Notification.requestPermission();
    }
    fetchRooms();
    const interval = setInterval(fetchRooms, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (activeRoom) {
      fetchMessages();
      const interval = setInterval(fetchMessages, 3000);
      return () => clearInterval(interval);
    }
  }, [activeRoom, fetchMessages]);

  useEffect(() => {
    messagesEnd.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || !activeRoom) return;
    try {
      await axios.post(`${API}/chat/send`, {
        room_id: activeRoom, sender_name: "Daniel Jubile", message: input, sender_type: "admin"
      });
      setInput("");
      fetchMessages();
    } catch (e) { console.error(e); }
  };

  return (
    <AdminLayout>
      <div data-testid="admin-chat" className="flex gap-4 h-[calc(100vh-120px)]">
        {/* Rooms */}
        <div className="w-72 bg-[#2A0510] border border-[#D4AF37]/10 rounded-[24px] overflow-hidden flex flex-col flex-shrink-0">
          <div className="p-4 border-b border-[#D4AF37]/10">
            <h3 className="font-['Playfair_Display'] text-sm text-[#F5E6D3]">Conversations</h3>
          </div>
          <div className="flex-1 overflow-y-auto">
            {rooms.length === 0 ? (
              <div className="p-6 text-center text-[#F5E6D3]/20 text-sm">No conversations yet</div>
            ) : (
              rooms.map(room => (
                <button key={room.id} data-testid={`chat-room-${room.id}`}
                  onClick={() => setActiveRoom(room.id)}
                  className={`w-full text-left p-4 border-b border-[#D4AF37]/5 hover:bg-[#4A0B20]/30 transition-colors ${activeRoom === room.id ? "bg-[#4A0B20]/50" : ""}`}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-[#F5E6D3] truncate">{room.customer_name || "Guest"}</span>
                    {room.unread_admin > 0 && (
                      <span className="bg-[#D4AF37] text-[#2A0510] text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">{room.unread_admin}</span>
                    )}
                  </div>
                  <p className="text-xs text-[#F5E6D3]/30 truncate">{room.last_message}</p>
                  <p className="text-[10px] text-[#F5E6D3]/20 mt-1">{room.customer_email}</p>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Chat */}
        <div className="flex-1 bg-[#2A0510] border border-[#D4AF37]/10 rounded-[24px] overflow-hidden flex flex-col">
          {!activeRoom ? (
            <div className="flex-1 flex flex-col items-center justify-center text-[#F5E6D3]/20">
              <MessageCircle size={40} className="mb-3" />
              <p className="text-sm">Select a conversation</p>
            </div>
          ) : (
            <>
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.map(m => (
                  <div key={m.id} className={`max-w-[70%] p-3.5 text-sm ${m.sender_type === "customer" ? "chat-bubble-customer self-start text-[#F5E6D3] mr-auto" : "chat-bubble-admin self-end text-[#F5E6D3] ml-auto"}`}>
                    <p className="text-[10px] text-[#D4AF37]/60 mb-1">{m.sender_name}</p>
                    <p className="leading-relaxed">{m.message}</p>
                    <p className="text-[9px] text-[#F5E6D3]/20 mt-1">{m.timestamp ? new Date(m.timestamp).toLocaleTimeString() : ""}</p>
                  </div>
                ))}
                <div ref={messagesEnd} />
              </div>
              <div className="p-4 border-t border-[#D4AF37]/10 flex gap-3">
                <input data-testid="admin-chat-input" value={input} onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && sendMessage()}
                  placeholder="Type your reply..."
                  className="flex-1 bg-[#5D0E28] border border-[#D4AF37]/15 text-[#F5E6D3] placeholder:text-[#F5E6D3]/25 rounded-full px-5 py-3 text-sm outline-none focus:border-[#D4AF37]/40" />
                <button data-testid="admin-chat-send" onClick={sendMessage}
                  className="bg-[#D4AF37] text-[#2A0510] w-11 h-11 rounded-full flex items-center justify-center hover:bg-[#F7E7CE] transition-colors">
                  <Send size={16} />
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
