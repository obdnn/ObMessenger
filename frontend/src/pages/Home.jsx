import Header from '../components/Header/Header.jsx'
import Friends from "../components/Friends/Friends.jsx";
import Chats from "../components/Chats/Chats.jsx";
import {useState} from "react";
import Profile from "../components/Profile/Profile.jsx";
import Search from "../components/Search/Search.jsx";
import './Home.css'

export default function Home() {
    const [tab, setTab] = useState('chats')
    const [targetChatId, setTargetChatId] = useState(null)

    const handleOpenChat = (chatId) => {
        setTargetChatId(chatId);
        setTab('chats');
    };

    return (
        <>
            <Header activeTab={tab} onTabChange={setTab}/>
            <main>
                {tab === 'friends' && <Friends onOpenChat={handleOpenChat} />}
                {tab === 'chats' && <Chats initialChatId={targetChatId} />}
                {tab === 'search' && <Search onOpenChat={handleOpenChat} />}
                {tab === 'profile' && <Profile/>}
            </main>
        </>
    )
}