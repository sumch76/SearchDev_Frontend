import React, { useEffect, useState, useRef } from "react";
import { useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import io from "socket.io-client";
import axios from "axios";
import { BASE_URL } from "@/utils/constants";

const Chat = () => {
    const { targetUserId } = useParams();
    const user = useSelector((store) => store.user);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState("");
    const [targetUser, setTargetUser] = useState(null);
    const socket = useRef(null);
    const scrollRef = useRef();

    useEffect(() => {
        if (!user) return;

        // Connect to socket
        socket.current = io(BASE_URL);

        // Join chat room
        socket.current.emit("joinChat", {
            userId: user._id,
            targetUserId,
        });

        // Listen for incoming messages
        socket.current.on("receiveMessage", (message) => {
            setMessages((prev) => [...prev, message]);
        });

        return () => {
            socket.current.disconnect();
        };
    }, [user, targetUserId]);

    useEffect(() => {
        // Fetch chat history
        const fetchChat = async () => {
            try {
                const res = await axios.get(`${BASE_URL}/chat/${targetUserId}`, {
                    withCredentials: true,
                });
                setMessages(res.data.messages || []);

                // Set target user info from participants
                const participants = res.data.participants || [];
                const target = participants.find((p) => p._id === targetUserId);
                setTargetUser(target);
            } catch (err) {
                console.error(err);
            }
        };
        fetchChat();
    }, [targetUserId]);

    useEffect(() => {
        scrollRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const sendMessage = (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

        const messageData = {
            senderId: user._id,
            targetUserId,
            text: newMessage,
        };

        socket.current.emit("sendMessage", messageData);
        // Optimistically add message (or wait for receiveMessage if you prefer)
        // setMessages((prev) => [...prev, { ...messageData, createdAt: new Date() }]);
        setNewMessage("");
    };

    if (!user || !targetUser) return <div className="flex justify-center items-center h-screen text-white">Loading chat...</div>;

    return (
        <div className="flex flex-col h-screen bg-slate-900 pt-20">
            {/* Header */}
            <div className="flex items-center p-4 bg-slate-800 border-b border-slate-700 shadow-md">
                <img
                    src={targetUser.photoURL || "https://via.placeholder.com/150"}
                    alt={targetUser.firstName}
                    className="w-10 h-10 rounded-full object-cover mr-3"
                />
                <h1 className="text-xl font-bold text-white">
                    {targetUser.firstName} {targetUser.lastName}
                </h1>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((msg, index) => {
                    const isMe = msg.senderId === user._id;
                    return (
                        <div
                            key={index}
                            ref={index === messages.length - 1 ? scrollRef : null}
                            className={`flex ${isMe ? "justify-end" : "justify-start"}`}
                        >
                            <div
                                className={`max-w-xs md:max-w-md p-3 rounded-2xl ${isMe
                                    ? "bg-pink-600 text-white rounded-tr-none"
                                    : "bg-slate-700 text-white rounded-tl-none"
                                    }`}
                            >
                                <p>{msg.text}</p>
                                <span className="text-xs opacity-70 mt-1 block text-right">
                                    {new Date(msg.createdAt).toLocaleTimeString([], {
                                        hour: "2-digit",
                                        minute: "2-digit",
                                    })}
                                </span>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Input */}
            <form onSubmit={sendMessage} className="p-4 bg-slate-800 border-t border-slate-700 flex gap-2">
                <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 p-3 rounded-xl bg-slate-700 text-white border border-slate-600 focus:outline-none focus:border-pink-500"
                />
                <button
                    type="submit"
                    className="bg-pink-600 hover:bg-pink-700 text-white p-3 rounded-xl transition-colors"
                >
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={1.5}
                        stroke="currentColor"
                        className="w-6 h-6"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5"
                        />
                    </svg>
                </button>
            </form>
        </div>
    );
};

export default Chat;
