import classes from './Button.module.css';

export default function Button({ children, isActive = false, variant = "default", ...props }) {
    const className = [
        classes.button,
        classes[variant],
        isActive && classes.active,
    ].filter(Boolean).join(' ');

    return (
        <button className={className} {...props} >
            {children}
        </button>
    );
}