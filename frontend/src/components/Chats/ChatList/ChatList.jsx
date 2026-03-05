import ChatUnit from "./ChatUnit/ChatUnit.jsx";
import { useState, useEffect, useRef } from "react";
import api from "../../../api";
import "./ChatList.css";

export default function ChatList({chats, messages, activeChatId, setActiveChatId, onDeleteChat, currentUserId, onSearchUser, typingStatus}) {
    const [searchQuery, setSearchQuery] = useState("");
    const [isFocused, setIsFocused] = useState(false);

    const [searchResults, setSearchResults] = useState([]);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);

    const API_BASE_URL = import.meta.env.VITE_API_URL;

    const getLastMessage = (chat) => {
        const chatMessages = messages[chat.id];

        if (chatMessages && chatMessages.length > 0) {
            return chatMessages[chatMessages.length - 1];
        }

        if (chat.last_message) {
            return {
                text: chat.last_message.text,
                timestamp: chat.last_message.timestamp,
                senderId: chat.last_message.senderId
            };
        }
        return null;
    };

    const getUnreadCount = (chat) => {
        if (messages[chat.id]) {
            return messages[chat.id].filter(
                msg => String(msg.senderId) !== String(currentUserId) && !msg.isRead
            ).length;
        }
        return chat.unread_count || 0;
    };

    const sortedChats = [...chats].sort((a, b) => {
        const msgA = getLastMessage(a);
        const msgB = getLastMessage(b);
        const timeA = msgA?.timestamp ? new Date(msgA.timestamp).getTime() : 0;
        const timeB = msgB?.timestamp ? new Date(msgB.timestamp).getTime() : 0;
        return timeB - timeA;
    });

    useEffect(() => {
        const fetchUsers = async () => {
            if (searchQuery.trim().length > 0) {
                setIsDropdownOpen(true);
                try {
                    const response = await api.get(`/api/users/search/?query=${searchQuery}`);
                    setSearchResults(response.data);
                } catch (error) {
                    console.error("Search error:", error);
                }
            } else {
                setIsDropdownOpen(false);
                setSearchResults([]);
            }
        };

        const delayDebounceFn = setTimeout(() => {
            fetchUsers();
        }, 200);

        return () => clearTimeout(delayDebounceFn);
    }, [searchQuery]);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setIsDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleUserSelect = (userId) => {
        onSearchUser?.(userId);
        setSearchQuery("");
        setIsDropdownOpen(false);
    };

    return (
        <div className="sections-grid-chat">
            <div ref={dropdownRef} className={`chatlist-search-container ${isFocused ? 'focused' : ''}`}>
                <svg className="chatlist-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="11" r="8"></circle>
                    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>

                <input
                    type="text"
                    className="chatlist-search-input"
                    placeholder="Search users to chat..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                />

                {isDropdownOpen && searchQuery.trim().length > 0 && (
                    <div className="search-dropdown">
                        {searchResults.length > 0 ? (
                            searchResults.map((user) => (
                                <div
                                    key={user.id}
                                    className="search-dropdown-item"
                                    onClick={() => handleUserSelect(user.id)}
                                >
                                    <div className="search-dropdown-avatar" style={{overflow: 'hidden'}}>
                                        {user.avatar ? (
                                            <img
                                                src={user.avatar.startsWith('http') ? user.avatar : `${API_BASE_URL}${user.avatar}`}
                                                alt={user.name}
                                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                            />
                                        ) : (
                                            user.name ? user.name[0].toUpperCase() : "?"
                                        )}
                                    </div>
                                    <span>{user.name}</span>
                                </div>
                            ))
                        ) : (
                            <div className="search-dropdown-item" style={{
                                justifyContent: 'center',
                                color: 'rgba(255, 255, 255, 0.5)',
                                cursor: 'default',
                                pointerEvents: 'none'
                            }}>
                                No users found
                            </div>
                        )}
                    </div>
                )}
            </div>

            {chats.length === 0 ? (
                <div className="chatlist-empty-state">
                    <p>Here will be your chats</p>
                </div>
            ) : (
                <div className="chatlist-items">
                    {sortedChats.map((el) => (
                        <ChatUnit
                            key={el.id}
                            {...el}
                            lastMessage={getLastMessage(el)}
                            unreadCount={getUnreadCount(el)}
                            isActive={el.id === activeChatId}
                            onSelect={setActiveChatId}
                            onDelete={onDeleteChat}
                            currentUserId={currentUserId}
                            isTyping={typingStatus[el.id] || false}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}