import {useRef, useEffect, useState} from "react";
import Button from "../Button/Button.jsx";
import "./Navigating.css";

export default function Navigating({active = 'chats', onChange}) {
    const navRef = useRef(null);
    const [indicatorStyle, setIndicatorStyle] = useState({});

    useEffect(() => {
        if (!navRef.current || !active) return;

        const activeButton = navRef.current.querySelector(
            `[data-tab="${active}"]`
        );

        if (activeButton) {
            const navRect = navRef.current.getBoundingClientRect();
            const buttonRect = activeButton.getBoundingClientRect();

            setIndicatorStyle({
                width: `${buttonRect.width}px`,
                transform: `translateX(${buttonRect.left - navRect.left - 6}px)`,
            });
        }
    }, [active]);

    return (
        <div className="nav" ref={navRef}>

            <span className="nav-indicator" style={indicatorStyle}/>

            <Button
                variant="nav-item"
                isActive={active === "friends"}
                onClick={() => onChange('friends')}
                data-tab="friends"
            >
                Friends

            </Button>

            <Button
                variant="nav-item"
                isActive={active === "chats"}
                onClick={() => onChange('chats')}
                data-tab="chats"
            >
                Chats

            </Button>

            <Button
                variant="nav-item"
                isActive={active === "search"}
                onClick={() => onChange('search')}
                data-tab="search"
            >
                Search

            </Button>

            <Button
                variant="nav-item"
                isActive={active === "profile"}
                onClick={() => onChange('profile')}
                data-tab="profile"
            >
                Profile
            </Button>
        </div>
    );
}