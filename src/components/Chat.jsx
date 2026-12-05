import { useEffect, useState, useRef } from "react";
import { Link, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import io from "socket.io-client";
import axios from "axios";
import { BASE_URL } from "@/utils/constants";
import { ArrowLeft, MessageSquare, Send, User } from "lucide-react";

const Chat = () => {
  const { targetUserId } = useParams();
  const user = useSelector((store) => store.user);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [targetUser, setTargetUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const socket = useRef(null);
  const scrollRef = useRef();

  useEffect(() => {
    if (!user) return;

    socket.current = io(BASE_URL);

    socket.current.emit("joinChat", {
      userId: user._id,
      targetUserId,
    });

    socket.current.on("receiveMessage", (message) => {
      setMessages((prev) => [...prev, message]);
    });

    return () => {
      socket.current.disconnect();
    };
  }, [user, targetUserId]);

  useEffect(() => {
    const fetchChat = async () => {
      setIsLoading(true);
      try {
        const res = await axios.get(`${BASE_URL}/chat/${targetUserId}`, {
          withCredentials: true,
        });
        setMessages(res.data.messages || []);

        const participants = res.data.participants || [];
        const target = participants.find((p) => p._id === targetUserId);
        setTargetUser(target || null);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchChat();
  }, [targetUserId]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !user || !socket.current) return;

    const messageData = {
      senderId: user._id,
      targetUserId,
      text: newMessage.trim(),
    };

    socket.current.emit("sendMessage", messageData);
    setNewMessage("");
  };

  const formatTime = (dateValue) => {
    if (!dateValue) return "Just now";
    const parsed = new Date(dateValue);
    if (Number.isNaN(parsed.getTime())) return "Just now";
    return parsed.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (!user || isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center pt-24 pb-12 px-4">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-indigo-500/30 border-t-indigo-400 rounded-full animate-spin" />
          <p className="text-sm text-slate-400">Loading conversation...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col pt-20 pb-4 px-4 max-w-4xl w-full mx-auto h-screen">
      <div className="flex-1 flex flex-col rounded-3xl bg-[#0d1424]/90 border border-white/10 shadow-2xl shadow-black/60 overflow-hidden">
        {/* Chat Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-4 bg-white/[0.03] border-b border-white/10">
          <div className="flex items-center gap-3.5">
            <Link
              to="/connections"
              aria-label="Back to connections"
              className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 text-slate-300 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>

            <div className="relative">
              {targetUser?.photoURL ? (
                <img
                  src={targetUser.photoURL}
                  alt={targetUser.firstName}
                  className="w-10 h-10 rounded-full object-cover ring-2 ring-indigo-500/40"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-slate-800 border border-white/10 flex items-center justify-center">
                  <User className="w-5 h-5 text-slate-400" />
                </div>
              )}
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#0d1424]" />
            </div>

            <div>
              <h1 className="text-base sm:text-lg font-bold text-white leading-tight">
                {targetUser
                  ? `${targetUser.firstName} ${targetUser.lastName || ""}`
                  : "Developer"}
              </h1>
              <p className="text-xs text-emerald-400 font-mono">
                Connected • Real-time chat
              </p>
            </div>
          </div>
        </div>

        {/* Messages Thread */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3.5">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-4">
              <div className="w-14 h-14 rounded-2xl bg-indigo-500/15 border border-indigo-500/25 text-indigo-400 flex items-center justify-center mb-4">
                <MessageSquare className="w-6 h-6" />
              </div>
              <p className="text-base font-semibold text-white">
                Say hello to {targetUser?.firstName || "your connection"}
              </p>
              <p className="text-sm text-slate-400 mt-1 max-w-xs">
                Break the ice — ask what they&apos;re currently building or
                invite them to collaborate.
              </p>
            </div>
          ) : (
            messages.map((msg, index) => {
              const isMe = msg.senderId === user._id;
              return (
                <div
                  key={msg._id || index}
                  ref={index === messages.length - 1 ? scrollRef : null}
                  className={`flex ${isMe ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[80%] sm:max-w-md px-4 py-2.5 rounded-2xl shadow-sm ${
                      isMe
                        ? "bg-indigo-500 text-white rounded-br-sm"
                        : "bg-white/[0.07] text-slate-100 border border-white/10 rounded-bl-sm"
                    }`}
                  >
                    <p className="text-sm leading-relaxed break-words">
                      {msg.text}
                    </p>
                    <span
                      className={`text-[10px] mt-1 block text-right ${
                        isMe ? "text-indigo-100/80" : "text-slate-400"
                      }`}
                    >
                      {formatTime(msg.createdAt)}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Composer */}
        <form
          onSubmit={sendMessage}
          className="p-3.5 sm:p-4 bg-white/[0.03] border-t border-white/10 flex items-center gap-2.5"
        >
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder={`Message ${targetUser?.firstName || ""}...`}
            className="flex-1 h-11 px-4 rounded-xl bg-white/[0.05] border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/25 transition-all"
          />
          <button
            type="submit"
            disabled={!newMessage.trim()}
            aria-label="Send message"
            className="h-11 px-4 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-semibold text-sm inline-flex items-center gap-2 transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-lg shadow-indigo-500/20"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </div>
    </div>
  );
};

export default Chat;
