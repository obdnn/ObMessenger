import {useEffect, useState} from "react";
import api from "../../api";
import OneFriend from "./OneFriend/OneFriend.jsx";
import "./Friends.css";
import LoadingIndicator from "../LoadingIndicator/LoadingIndicator.jsx";

export default function Friends({ onOpenChat }) {
    const [friends, setFriends] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadFriends();
    }, []);

    const loadFriends = async () => {
        try {
            const res = await api.get("/friends/");
            setFriends(res.data);
        } catch (error) {
            console.error("Failed to load friends:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (friendshipId) => {
        const friendship = friends.find(f => f.id === friendshipId);
        if (!friendship) return;

        try {
            await api.post(`/friends/toggle/${friendship.friend.id}/`);
            setFriends(prev => prev.filter(f => f.id !== friendshipId));
        } catch (error) {
            console.error("Failed to remove friend:", error);
            alert("Failed to remove friend");
        }
    };

    if (loading) return <LoadingIndicator inline />;

    return (
        <section className="sections">
            <div className="sections-grid">
                {friends.length === 0 ? (
                    <p className="empty-friends-text">No friends yet. Add some from the Search tab!</p>
                ) : (
                    friends.map((friendship) => (
                        <OneFriend
                            key={friendship.id}
                            id={friendship.friend.id}
                            name={friendship.friend.username}
                            email={friendship.friend.email}
                            phone={friendship.friend.phone}
                            avatar={friendship.friend.avatar}
                            onDelete={() => handleDelete(friendship.id)}
                            onOpenChat={onOpenChat}
                        />
                    ))
                )}
            </div>
        </section>
    );
}