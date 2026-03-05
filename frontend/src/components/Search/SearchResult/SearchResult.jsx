import "./SearchResult.css";
import Button from "../../Button/Button.jsx";
import { useState } from "react";
import api from "../../../api";

export default function SearchResult({ id, name, email, phone, avatar, is_friend, onOpenChat }) {
    const [conditionAdd, setConditionAdd] = useState(is_friend || false);

    const handleGoToChat = async (e) => {
        e.stopPropagation();
        try {
            const res = await api.post(`/api/chats/create/${id}/`);
            onOpenChat(res.data.id);
        } catch (error) {
            console.error(error);
            alert("Failed to open chat");
        }
    };

    const handleAddFriend = async (e) => {
        e.stopPropagation();
        try {
            const res = await api.post(`/friends/toggle/${id}/`);
            setConditionAdd(res.data.is_friend);
        } catch (error) {
            console.error(error);
            alert("Failed to update friend status");
        }
    };

    return (
        <div className="search-item">
            <div className="search-avatar">
                {avatar ? (
                    <img
                        src={avatar}
                        alt={name}
                        style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            borderRadius: '50%'
                        }}
                    />
                ) : (
                    name?.charAt(0).toUpperCase() || 'U'
                )}
            </div>

            <div className="search-text">
                <span className="search-name">{name}</span>
                {email && <p className="search-meta">{email}</p>}
                {phone && <p className="search-meta">{phone}</p>}
            </div>

            <div className="search-actions">
                <Button
                    variant={conditionAdd ? "active-ghost" : "ghost"}
                    aria-label="Add to Friends"
                    onClick={handleAddFriend}
                >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                        <path
                            d="M15 19C15 16.7909 13.2091 15 11 15H6C3.79086 15 2 16.7909 2 19"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                        <circle cx="8.5" cy="7" r="3" stroke="currentColor" strokeWidth="2"/>
                        <path
                            d="M18 8V14M15 11H21"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                </Button>

                <Button
                    variant="ghost"
                    aria-label="Send Message"
                    onClick={handleGoToChat}
                >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                        <path
                            d="M4 6H20V16H6L4 18V6Z"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinejoin="round"
                        />
                        <path d="M7 10H17" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                        <path d="M7 13H14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                    </svg>
                </Button>
            </div>
        </div>
    );
}