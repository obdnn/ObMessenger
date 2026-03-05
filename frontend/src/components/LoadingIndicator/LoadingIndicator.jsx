import './LoadingIndicator.css';

export default function LoadingIndicator({ inline = false }) {
    if (inline) {
        return (
            <div className="loading-inline">
                <div className="dot"></div>
                <div className="dot"></div>
                <div className="dot"></div>
            </div>
        );
    }

    return (
        <div className="loading-container">
            <div className="loading-dots">
                <div className="dot"></div>
                <div className="dot"></div>
                <div className="dot"></div>
            </div>
        </div>
    );
}