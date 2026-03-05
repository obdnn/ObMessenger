import ChatList from "./ChatList/ChatList.jsx";
import ChatWindow from "./ChatWindow/ChatWindow.jsx";
import { useState, useEffect, useRef, useCallback } from "react";
import api from "../../api";
import "./Chats.css";

export default function Chats({ initialChatId }) {
    const [activeChatId, setActiveChatId] = useState(null);
    const [chats, setChats] = useState([]);
    const [messages, setMessages] = useState({});
    const [currentUserId, setCurrentUserId] = useState(null);
    const [typingStatus, setTypingStatus] = useState({});

    const WS_BASE_URL = import.meta.env.VITE_WS_URL;

    const ws = useRef(null);
    const globalWs = useRef(null);

    useEffect(() => {
        if (initialChatId) {
            setActiveChatId(initialChatId);
        }
    }, [initialChatId]);

    const fetchChats = useCallback(async () => {
        const token = localStorage.getItem('access');
        if (!token) return;

        try {
            const response = await api.get(`/api/chats/`);
            setChats(response.data);
        } catch (error) {
            console.error("Error fetching chats:", error);
        }
    }, []);

    useEffect(() => {
        const token = localStorage.getItem('access');
        if (!token) return;

        try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            setCurrentUserId(String(payload.user_id));
        } catch (e) {
            console.error("Error parsing token:", e);
        }

        fetchChats();
    }, [fetchChats]);

    useEffect(() => {
        if (!currentUserId) return;
        const token = localStorage.getItem('access');
        if (!token) return;

        globalWs.current = new WebSocket(`${WS_BASE_URL}/ws/notifications/?token=${token}`);

        globalWs.current.onmessage = (event) => {
            const data = JSON.parse(event.data);

            if (data.type === 'global_notification') {
                if (data.notification_type === 'new_message') {
                    setMessages(prev => {
                        const currentMsgs = prev[data.chat_id] || [];
                        if (currentMsgs.some(m => m.id === data.id)) return prev;

                        return {
                            ...prev,
                            [data.chat_id]: [...currentMsgs, {
                                id: data.id,
                                text: data.message,
                                senderId: String(data.sender_id),
                                timestamp: new Date(data.timestamp),
                                isRead: false
                            }]
                        };
                    });

                    setChats(prevChats => {
                        const chatExists = prevChats.find(c => c.id === data.chat_id);
                        if (!chatExists) {
                            fetchChats();
                        }
                        return prevChats;
                    });
                } else if (data.notification_type === 'typing') {
                    setTypingStatus(prev => ({
                        ...prev,
                        [data.chat_id]: data.is_typing
                    }));
                }
            }
        };

        return () => {
            if (globalWs.current) globalWs.current.close();
        };
    }, [currentUserId, fetchChats]);

    useEffect(() => {
        if (!activeChatId) return;
        const token = localStorage.getItem('access');
        if (!token) return;

        ws.current = new WebSocket(`${WS_BASE_URL}/ws/chat/${activeChatId}/?token=${token}`);

        ws.current.onmessage = (event) => {
            const data = JSON.parse(event.data);

            if (data.type === 'history') {
                setMessages(prev => ({
                    ...prev,
                    [activeChatId]: data.messages.map(msg => ({
                        id: msg.id,
                        text: msg.message,
                        senderId: String(msg.user_id),
                        timestamp: msg.timestamp ? new Date(msg.timestamp) : new Date(),
                        isRead: true
                    }))
                }));
            } else if (data.type === 'chat_message') {
                setMessages(prev => {
                    const currentMsgs = prev[activeChatId] || [];
                    return {
                        ...prev,
                        [activeChatId]: [...currentMsgs, {
                            id: data.id,
                            text: data.message,
                            senderId: String(data.user_id),
                            timestamp: data.timestamp ? new Date(data.timestamp) : new Date(),
                            isRead: true
                        }]
                    };
                });

                if (String(data.user_id) !== String(currentUserId)) {
                    api.post(`/api/chats/${activeChatId}/read/`).catch(e => console.error("Error marking as read:", e));
                }
            } else if (data.type === 'typing') {
                if (String(data.user_id) !== String(currentUserId)) {
                    setTypingStatus(prev => ({
                        ...prev,
                        [activeChatId]: data.is_typing
                    }));
                }
            }
        };

        const markAsRead = async () => {
            try {
                await api.post(`/api/chats/${activeChatId}/read/`);

                setChats(prevChats => prevChats.map(chat =>
                    chat.id === activeChatId ? { ...chat, unread_count: 0 } : chat
                ));

                setMessages(prev => {
                    const currentMsgs = prev[activeChatId];
                    if (!currentMsgs) return prev;
                    return {
                        ...prev,
                        [activeChatId]: currentMsgs.map(msg => ({...msg, isRead: true}))
                    };
                });
            } catch (error) {
                console.error("Error marking messages as read:", error);
            }
        };

        markAsRead();

        return () => {
            if (ws.current) ws.current.close();
        };
    }, [activeChatId, currentUserId]);

    const handleCreateChat = async (targetUserId) => {
        try {
            const response = await api.post(`/api/chats/create/${targetUserId}/`);
            const newChat = response.data;

            setChats(prevChats => {
                const chatExists = prevChats.find(chat => chat.id === newChat.id);
                if (!chatExists) {
                    return [newChat, ...prevChats];
                }
                return prevChats;
            });
            setActiveChatId(newChat.id);
        } catch (error) {
            console.error("Error creating chat:", error);
        }
    };

    const handleDeleteChat = async (chatId) => {
        try {
            await api.delete(`/api/chats/${chatId}/delete/`);

            setChats(prevChats => prevChats.filter(chat => chat.id !== chatId));
            if (activeChatId === chatId) {
                setActiveChatId(null);
            }
        } catch (error) {
            console.error("Error deleting chat:", error);
        }
    };

    const handleSelectChat = (chatId) => {
        setActiveChatId(chatId);
    };

    const handleBackToList = () => {
        setActiveChatId(null);
    };

    const handleSendMessage = (messageText) => {
        if (!ws.current || ws.current.readyState !== WebSocket.OPEN) return;

        ws.current.send(JSON.stringify({
            message: messageText
        }));
    };

    const handleSendTyping = (isTyping) => {
        if (ws.current && ws.current.readyState === WebSocket.OPEN) {
            ws.current.send(JSON.stringify({
                action: 'typing',
                is_typing: isTyping
            }));
        }
    };

    const activeChat = chats.find(chat => chat.id === activeChatId);
    const activeChatMessages = activeChatId ? (messages[activeChatId] || []) : [];

    if (!currentUserId) return <div>Loading...</div>;

    return (
        <div className={`chats-container ${activeChatId ? 'chat-active' : ''}`}>
            <ChatList
                chats={chats}
                messages={messages}
                activeChatId={activeChatId}
                setActiveChatId={handleSelectChat}
                onDeleteChat={handleDeleteChat}
                currentUserId={currentUserId}
                onSearchUser={handleCreateChat}
                typingStatus={typingStatus}
            />
            {activeChatId ? (
                <ChatWindow
                    chatInfo={activeChat}
                    messages={activeChatMessages}
                    currentUserId={currentUserId}
                    onBack={handleBackToList}
                    onSendMessage={handleSendMessage}
                    isTyping={typingStatus[activeChatId]}
                    onSendTyping={handleSendTyping}
                />
            ) : (
                <div className="chatwindow-empty">
                    <div className="chatwindow-empty-content">
                        <h2>Select a chat to start messaging</h2>
                    </div>
                </div>
            )}
        </div>
    );
}