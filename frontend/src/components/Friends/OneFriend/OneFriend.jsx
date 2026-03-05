import "./OneFriend.css";
import Button from "../../Button/Button.jsx";
import { useState } from "react";
import Modal from "../../Modal/Modal.jsx";
import api from "../../../api";

export default function OneFriend({ id, name, avatar, email, phone, onClick, onDelete, onOpenChat }) {
    const [profileModal, setProfileModal] = useState(false);
    const [copiedItem, setCopiedItem] = useState(null);

    const handleCloseProfileModal = () => {
        setProfileModal(false);
    };

    const handleCardClick = () => {
        setProfileModal(true);
        onClick?.();
    };

    const handleCopyToClipboard = async (text, type) => {
        try {
            await navigator.clipboard.writeText(text);
            setCopiedItem(type);
            setTimeout(() => setCopiedItem(null), 2000);
        } catch (err) {
            console.error('Failed to copy:', err);
        }
    };

    const handleGoToChat = async (e) => {
        e.stopPropagation();
        try {
            const res = await api.post(`/api/chats/create/${id}/`);
            onOpenChat?.(res.data.id);
        } catch (error) {
            console.error(error);
            alert("Failed to open chat");
        }
    };

    return (
        <div className="friend-item" onClick={handleCardClick}>
            <div className="friend-btns">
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

                {/*<Modal open={modal} close={handleCloseModal}>*/}
                {/*    <div className="dialog-header">*/}
                {/*        <h3 className="dialog-title">{name}</h3>*/}
                {/*        <Button variant="nav" onClick={handleCloseModal} aria-label="Close dialog">*/}
                {/*            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">*/}
                {/*                <line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" strokeWidth="2"*/}
                {/*                      strokeLinecap="round"/>*/}
                {/*                <line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" strokeWidth="2"*/}
                {/*                      strokeLinecap="round"/>*/}
                {/*            </svg>*/}
                {/*        </Button>*/}
                {/*    </div>*/}

                {/*    <div className="dialog-body">*/}
                {/*        {messages.length === 0 ? (*/}
                {/*            <p className="no-messages">No messages yet. Start the conversation!</p>*/}
                {/*        ) : (*/}
                {/*            <div className="messages-list">*/}
                {/*                {messages.map((msg, index) => (*/}
                {/*                    <div*/}
                {/*                        key={index}*/}
                {/*                        className={`message-item-dialog ${msg.fromMe ? "my-message-dialog" : "other-message-dialog"}`}*/}
                {/*                    >*/}
                {/*                        <p className="message-text">{msg.text}</p>*/}
                {/*                        <span className="message-time">*/}
                {/*                        {msg.timestamp.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})}*/}
                {/*                    </span>*/}
                {/*                    </div>*/}
                {/*                ))}*/}
                {/*            </div>*/}
                {/*        )}*/}
                {/*    </div>*/}

                {/*    <div className="dialog-footer">*/}
                {/*        <MessageBar onSendMessage={handleSendMessage}/>*/}
                {/*    </div>*/}
                {/*</Modal>*/}

                <Modal open={profileModal} close={handleCloseProfileModal}>
                    <div className="dialog-header">
                        <h3 className="dialog-title">Profile</h3>
                        <Button variant="nav" onClick={handleCloseProfileModal} aria-label="Close dialog">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                                <line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                                <line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                            </svg>
                        </Button>
                    </div>

                    <div className="dialog-body">
                        <div className="profile-content">
                            {avatar ? (
                                <img src={avatar} alt={name} className="profile-avatar"/>
                            ) : (
                                <div className="profile-avatar-letter">{name?.charAt(0) || 'U'}</div>
                            )}
                            <h2 className="profile-name">{name}</h2>

                            <div className="profile-contacts">
                                {email && (
                                    <div
                                        className={`contact-item ${copiedItem === 'email' ? 'copied' : ''}`}
                                        onClick={() => handleCopyToClipboard(email, 'email')}
                                    >
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                                            <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                                                  stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                        </svg>
                                        <span>{copiedItem === 'email' ? 'Copied!' : email}</span>
                                    </div>
                                )}

                                {phone && (
                                    <div
                                        className={`contact-item ${copiedItem === 'phone' ? 'copied' : ''}`}
                                        onClick={() => handleCopyToClipboard(phone, 'phone')}
                                    >
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                                            <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z"
                                                  stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                        </svg>
                                        <span>{copiedItem === 'phone' ? 'Copied!' : phone}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </Modal>

                <Button
                    variant="delete"
                    onClick={(e) => {
                        e.stopPropagation();
                        onDelete();
                    }}
                >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M3 6h18M8 6V4c0-1.1.9-2 2-2h4c1.1 0 2 .9 2 2v2m3 0v12c0 1.1-.9 2-2 2H7c-1.1 0-2-.9-2-2V6h14ZM10 11v6M14 11v6" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                </Button>
            </div>

            {avatar ? (
                <img src={avatar} alt={name} className="friend-avatar"/>
            ) : (
                <div className="friend-avatar-letter">{name?.charAt(0) || 'U'}</div>
            )}

            <div className="friend-text">
                <span className="friend-name">{name}</span>
            </div>
        </div>
    );
}



