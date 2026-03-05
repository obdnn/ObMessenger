import MessageBar from "../../MessageBar/MessageBar.jsx";
import "./ChatWindow.css";
import { useState, useEffect, useRef } from "react";

export default function ChatWindow({ chatInfo, messages, currentUserId, onBack, onSendMessage, isTyping, onSendTyping }) {
    const [localMessages, setLocalMessages] = useState([]);
    const messagesEndRef = useRef(null);
    const typingTimeoutRef = useRef(null);
    const API_BASE_URL = import.meta.env.VITE_API_URL;

    useEffect(() => {
        if (messages) {
            const formattedMessages = messages.map(msg => ({
                id: msg.id,
                text: msg.text,
                timestamp: new Date(msg.timestamp),
                fromMe: msg.senderId === currentUserId
            }));
            setLocalMessages(formattedMessages);
        }
    }, [messages, currentUserId]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [localMessages, isTyping]);

    const handleSendMessage = (messageText) => {
        if (messageText.trim()) {
            const newMessage = {
                id: `m${Date.now()}`,
                text: messageText,
                timestamp: new Date(),
                fromMe: true
            };

            setLocalMessages(prev => [...prev, newMessage]);
            onSendMessage?.(messageText);

            if (onSendTyping) onSendTyping(false);
            if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
        }
    };

    const handleTyping = () => {
        if (onSendTyping) onSendTyping(true);

        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
        }

        typingTimeoutRef.current = setTimeout(() => {
            if (onSendTyping) onSendTyping(false);
        }, 2000);
    };

    const getOtherParticipant = () => {
        if (!chatInfo) return null;
        return chatInfo.participants.find(p => String(p.id) !== String(currentUserId));
    };

    const otherParticipant = getOtherParticipant();

    const buildAvatarUrl = (avatar) => {
        if (!avatar) return null;
        return avatar.startsWith("http") ? avatar : `${API_BASE_URL}${avatar}`;
    };

    const getInitials = (name) => {
        if (!name) return "?";
        const words = name.split(" ");
        if (words.length >= 2) {
            return (words[0][0] + words[1][0]).toUpperCase();
        }
        return name[0].toUpperCase();
    };

    return (
        <div className="chat-window">
            <div className="chat-window-header mobile-header">
                <button className="back-button" onClick={onBack}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                        <path
                            d="M15 18L9 12L15 6"
                            stroke="currentColor"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                </button>
                <h3>{otherParticipant?.name || "Chat"}</h3>
            </div>

            <div className="messages-container">
                <div className="chat-body">
                    {localMessages.length === 0 ? (
                        <div className="chat-no-messages">
                            <p>No messages yet. Start the conversation!</p>
                        </div>
                    ) : (
                        <div className="chat-messages-list">
                            {localMessages.map((msg) => {
                                const isMe = msg.fromMe;

                                const sender = isMe
                                    ? chatInfo?.participants.find(p => String(p.id) === String(currentUserId))
                                    : otherParticipant;

                                return (
                                    <div key={msg.id} className={`message-item ${isMe ? "my-message" : "other-message"}`}>
                                        {!isMe && (
                                            <div className="message-avatar">
                                                {buildAvatarUrl(sender?.avatar) ? (
                                                    <img src={buildAvatarUrl(sender?.avatar)} alt={sender?.name || "User"} />
                                                ) : (
                                                    <div className="message-avatar-placeholder">
                                                        {getInitials(sender?.name)}
                                                    </div>
                                                )}
                                            </div>
                                        )}

                                        <div className="message-content">
                                            <div className="message-handler">
                                                {msg.text}
                                            </div>
                                            <span className="message-time">
                                                {msg.timestamp.toLocaleTimeString("uk-UA", {
                                                    hour: "2-digit",
                                                    minute: "2-digit"
                                                })}
                                            </span>
                                        </div>

                                        {isMe && (
                                            <div className="message-avatar">
                                                {buildAvatarUrl(sender?.avatar) ? (
                                                    <img src={buildAvatarUrl(sender?.avatar)} alt={sender?.name || "User"} />
                                                ) : (
                                                    <div className="message-avatar-placeholder">
                                                        {getInitials(sender?.name)}
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}

                            {isTyping && (
                                <div className="message-item other-message typing-indicator-container">
                                    <div className="message-avatar">
                                        {buildAvatarUrl(otherParticipant?.avatar) ? (
                                            <img src={buildAvatarUrl(otherParticipant?.avatar)} alt={otherParticipant?.name || "User"} />
                                        ) : (
                                            <div className="message-avatar-placeholder">
                                                {getInitials(otherParticipant?.name)}
                                            </div>
                                        )}
                                    </div>
                                    <div className="message-content typing-content">
                                        <span style={{ fontStyle: "italic", color: "#888", fontSize: "0.9rem" }}>
                                            Typing...
                                        </span>
                                    </div>
                                </div>
                            )}

                            <div ref={messagesEndRef} />
                        </div>
                    )}
                </div>
            </div>

            <MessageBar
                onSendMessage={handleSendMessage}
                onTyping={handleTyping}
            />
        </div>
    );
}