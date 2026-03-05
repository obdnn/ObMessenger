import { useState } from "react";
import "./MessageBar.css";
import Button from "../Button/Button.jsx";

export default function MessageBar({ onSendMessage, onTyping }) {
    const [message, setMessage] = useState("");
    const [isFocused, setIsFocused] = useState(false);

    function handleSubmit(e) {
        e.preventDefault();
        if (message.trim()) {
            onSendMessage(message);
            setMessage("");
        }
    }

    function handleChange(e) {
        setMessage(e.target.value);
        if (onTyping) {
            onTyping(e.target.value);
        }
    }

    return (
        <form className="message-bar" onSubmit={handleSubmit}>
            <div
                className={`message-bar-container ${isFocused ? "focused" : ""}`}
            >
                <input
                    type="text"
                    value={message}
                    onChange={handleChange}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    placeholder="Send message..."
                    className="message-input"
                />
                <Button
                    type="submit"
                    variant="active-ghost"
                    disabled={!message.trim()}
                    aria-label="Send message"
                >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                        <path
                            d="M22 2L11 13M22 2L15 22L11 13M22 2L2 9L11 13"
                            stroke="currentColor"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                </Button>
            </div>
        </form>
    );
}