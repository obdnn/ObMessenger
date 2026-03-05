import { useState, useEffect, useRef } from 'react'
import "./ChatUnit.css"

export default function ChatUnit({
                                     id,
                                     participants,
                                     lastMessage,
                                     unreadCount,
                                     isActive,
                                     onSelect,
                                     onDelete,
                                     currentUserId,
                                     isTyping
                                 }) {

    const [showMenu, setShowMenu] = useState(false)
    const [menuPosition, setMenuPosition] = useState({ x: 0, y: 0 })
    const menuRef = useRef(null)

    const companion = participants.find((user) => String(user.id) !== String(currentUserId));

    const handleUnitClick = () => {
        onSelect(id)
    };

    const handleContextMenu = (e) => {
        e.preventDefault();
        setMenuPosition({ x: e.clientX, y: e.clientY });
        setShowMenu(true);
    };

    const handleDelete = () => {
        onDelete(id);
        setShowMenu(false);
    };

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (menuRef.current && !menuRef.current.contains(e.target)) {
                setShowMenu(false);
            }
        };

        if (showMenu) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [showMenu]);

    const formatTimestamp = (timestamp) => {
        const messageDate = new Date(timestamp);
        const today = new Date();

        today.setHours(0, 0, 0, 0);
        const messageDateOnly = new Date(messageDate);
        messageDateOnly.setHours(0, 0, 0, 0);

        if (messageDateOnly.getTime() === today.getTime()) {
            return messageDate.toLocaleTimeString('uk-UA', {
                hour: '2-digit',
                minute: '2-digit'
            });
        }

        return messageDate.toLocaleDateString('uk-UA', {
            day: '2-digit',
            month: '2-digit',
            year: '2-digit'
        });
    };

    return (
        <>
            <div
                className={`chatunit-item ${isActive ? "active" : ""}`}
                onClick={handleUnitClick}
                onContextMenu={handleContextMenu}
            >
                <div className="chatunit-avatar">
                    {companion.avatar ? (
                        <img src={companion.avatar} alt={companion.name} />
                    ) : (
                        <span>{companion.name[0].toUpperCase()}</span>
                    )}
                </div>

                <div className="chatunit-content">
                    <div className="chatunit-header">
                        <div className="chatunit-name">{companion.name}</div>
                        <div className="chatunit-last-time">
                            {!isTyping && lastMessage ? formatTimestamp(lastMessage.timestamp) : ""}
                        </div>
                    </div>

                    <div className="chatunit-footer">
                        <div className="chatunit-last-message">
                            {isTyping ? (
                                <span className="chatunit-typing-text">Typing...</span>
                            ) : (
                                lastMessage ? lastMessage.text : "No messages"
                            )}
                        </div>

                        {unreadCount > 0 && !isTyping && (
                            <div className="chatunit-unread">
                                {unreadCount}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {showMenu && (
                <div
                    ref={menuRef}
                    className="context-menu"
                    style={{ top: `${menuPosition.y}px`, left: `${menuPosition.x}px` }}
                >
                    <button onClick={handleDelete}>Delete</button>
                </div>
            )}
        </>
    )
}