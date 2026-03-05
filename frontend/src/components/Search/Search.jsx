import "./Search.css";
import api from "../../api";
import SearchBar from "./SearchBar/SearchBar.jsx";
import SearchResult from "./SearchResult/SearchResult.jsx";
import { useState } from "react";

export default function Search({ onOpenChat }) {
    const [results, setResults] = useState([]);

    async function handleSearch(query) {
        const value = query.toLowerCase().trim();

        if (!value) {
            setResults([]);
            return;
        }

        try {
            const res = await api.get(`/users/?q=${value}`);
            setResults(res.data);
        } catch (error) {
            console.error(error);
        }
    }

    return (
        <section className="sections">
            <SearchBar onSearch={handleSearch} />

            <div className="sections-grid">
                {results.map((user) => (
                    <SearchResult
                        key={user.id}
                        id={user.id}
                        name={user.username}
                        email={user.email}
                        phone={user.phone}
                        avatar={user.avatar}
                        is_friend={user.is_friend}
                        onOpenChat={onOpenChat}
                    />
                ))}
            </div>
        </section>
    );
}