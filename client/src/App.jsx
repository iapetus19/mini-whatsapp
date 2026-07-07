import { useState } from 'react'
import Sidebar from './components/Sidebar'
import ChatWindow from './pages/ChatWindow'
import Groups from './pages/Groups'
import './App.css'

export default function App() {
  const [activeUser] = useState({ id: '12c99204', username: 'Robert_Schmeler' })
  const [selectedChat, setSelectedChat] = useState(null)
  const [activeTab, setActiveTab] = useState('chats')

  return (
    <div className="app">
      <Sidebar
        activeUser={activeUser}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onSelectChat={setSelectedChat}
        selectedChat={selectedChat}
      />
      <div className="main">
        {activeTab === 'chats' && (
          selectedChat
            ? <ChatWindow activeUser={activeUser} selectedChat={selectedChat} />
            : <div className="empty-state">Select a conversation</div>
        )}
        {activeTab === 'groups' && (
          <Groups activeUser={activeUser} />
        )}
      </div>
    </div>
  )
}