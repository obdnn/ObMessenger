import './Modal.css';
import { createPortal } from 'react-dom';
import { useRef, useEffect } from "react";

export default function Modal({ children, open, close }) {
    const dialogRef = useRef();

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === "Escape") {
                close?.();
            }
        };
        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [close]);

    useEffect(() => {
        if (open) {
            dialogRef.current?.showModal();
            document.body.style.overflow = 'hidden';
        } else {
            dialogRef.current?.close();
            document.body.style.overflow = '';
        }

        return () => {
            document.body.style.overflow = '';
        };
    }, [open]);

    const handleBackdropClick = (e) => {
        if (e.target === dialogRef.current) {
            close?.();
        }
    };

    return createPortal(
        <dialog
            ref={dialogRef}
            className="dialog"
            onClick={handleBackdropClick}
        >
            <div className="dialog-content" onClick={(e) => e.stopPropagation()}>
                {children}
            </div>
        </dialog>,
        document.getElementById('dialog')
    );
}