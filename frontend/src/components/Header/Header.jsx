import logo from '/Logo_Ob_NoBg.png'
import './Header.css'
import Navigating from "../Navigating/Navigating.jsx";

export default function Header({ activeTab, onTabChange }) {
    return (
        <header className="header">
            <div className="header-left">
                <img src={logo} alt="Logo" />
                <h3>Messenger</h3>
            </div>

            <div className="header-center">
                <Navigating active={activeTab} onChange={onTabChange} />
            </div>

            <div className="header-right">
            </div>
        </header>
    );
}