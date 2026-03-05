import { useState } from "react";
import "./SearchBar.css";

export default function SearchBar({onSearch}) {
    const [search, setSearch] = useState("");
    const [isFocused, setIsFocused] = useState(false);

    function handleSubmit(e) {
        e.preventDefault();
        onSearch(search);
    }

    return (
        <form className="search-bar" onSubmit={handleSubmit}>
            <div
                className={`search-bar-container ${
                    isFocused ? "focused" : ""
                }`}
            >
                <div className="search-icon">
                    <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <circle cx="11" cy="11" r="8" />
                        <path d="m21 21-4.35-4.35" />
                    </svg>
                </div>

                <input
                    type="text"
                    value={search}
                    onChange={(e) => {
                        setSearch(e.target.value)
                        onSearch(e.target.value);
                    }}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    placeholder="Search friends..."
                    className="search-input"
                />
            </div>
        </form>
    );
}
