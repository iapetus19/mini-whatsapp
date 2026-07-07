import { useEffect, useState } from 'react'
import { getUsers } from '../api/index'
import './Sidebar.css'

export default function Sidebar({ activeUser, activeTab, setActiveTab, onSelectChat, selectedChat }) {
  const [users, setUsers] = useState([])

  useEffect(() => {
    getUsers().then(res => {
      setUsers(res.data.filter(u => u.id !== activeUser.id))
    })
  }, [])

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h2>Messages</h2>
        <div className="tabs">
          <button
            className={activeTab === 'chats' ? 'active' : ''}
            onClick={() => setActiveTab('chats')}
          >Chats</button>
          <button
            className={activeTab === 'groups' ? 'active' : ''}
            onClick={() => setActiveTab('groups')}
          >Groups</button>
        </div>
      </div>

      <div className="user-list">
        {users.map(user => (
          <div
            key={user.id}
            className={`user-item ${selectedChat?.id === user.id ? 'active' : ''}`}
            onClick={() => onSelectChat(user)}
          >
            <div className="avatar">{user.username[0].toUpperCase()}</div>
            <div className="user-info">
              <span className="username">{user.username}</span>
              <span className="email">{user.email}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}