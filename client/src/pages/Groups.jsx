import { useEffect, useState } from 'react'
import { getGroups, getGroupFeed, sendGroupMessage, createGroup } from '../api/index'
import './Groups.css'

export default function Groups({ activeUser }) {
  const [groups, setGroups] = useState([])
  const [selectedGroup, setSelectedGroup] = useState(null)
  const [feed, setFeed] = useState([])
  const [text, setText] = useState('')
  const [showCreate, setShowCreate] = useState(false)
  const [newGroupName, setNewGroupName] = useState('')

  useEffect(() => {
    fetchGroups()
  }, [])

  useEffect(() => {
    if (selectedGroup) {
      fetchFeed()
      const interval = setInterval(fetchFeed, 3000)
      return () => clearInterval(interval)
    }
  }, [selectedGroup])

  const fetchGroups = async () => {
    try {
      const res = await getGroups()
      setGroups(res.data)
    } catch (err) {
      console.error(err)
    }
  }

  const fetchFeed = async () => {
    try {
      const res = await getGroupFeed(selectedGroup.group_id)
      setFeed(res.data)
    } catch (err) {
      console.error(err)
    }
  }

  const handleSend = async () => {
    if (!text.trim()) return
    try {
      await sendGroupMessage(selectedGroup.group_id, {
        sender_id: activeUser.id,
        message_text: text
      })
      setText('')
      fetchFeed()
    } catch (err) {
      console.error(err)
    }
  }

  const handleCreateGroup = async () => {
    if (!newGroupName.trim()) return
    try {
      await createGroup({ group_name: newGroupName, created_by: activeUser.id })
      setNewGroupName('')
      setShowCreate(false)
      fetchGroups()
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <div className="groups-layout">
      <div className="groups-sidebar">
        <div className="groups-header">
          <h3>Groups</h3>
          <button className="new-group-btn" onClick={() => setShowCreate(!showCreate)}>+</button>
        </div>

        {showCreate && (
          <div className="create-group">
            <input
              placeholder="Group name"
              value={newGroupName}
              onChange={e => setNewGroupName(e.target.value)}
            />
            <button onClick={handleCreateGroup}>Create</button>
          </div>
        )}

        {groups.map(g => (
          <div
            key={g.group_id}
            className={`group-item ${selectedGroup?.group_id === g.group_id ? 'active' : ''}`}
            onClick={() => setSelectedGroup(g)}
          >
            <div className="group-avatar">{g.group_name[0].toUpperCase()}</div>
            <span>{g.group_name}</span>
          </div>
        ))}
      </div>

      <div className="group-chat">
        {selectedGroup ? (
          <>
            <div className="chat-header">
              <div className="avatar">{selectedGroup.group_name[0].toUpperCase()}</div>
              <span className="chat-username">{selectedGroup.group_name}</span>
            </div>

            <div className="messages">
              {feed.map((msg, i) => (
                <div key={i} className={`bubble-wrapper ${msg.sender === activeUser.username ? 'mine' : 'theirs'}`}>
                  <div className={`bubble ${msg.sender === activeUser.username ? 'mine' : 'theirs'}`}>
                    {msg.sender !== activeUser && (
                      <span className="sender-name">{msg.sender}</span>
                    )}
                    <p>{msg.message_text}</p>
                    <span className="time">
                      {new Date(msg.sent_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="input-bar">
              <input
                placeholder="iMessage"
                value={text}
                onChange={e => setText(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSend()}
              />
              <button onClick={handleSend}>
                <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
                  <path d="M2 21l21-9L2 3v7l15 2-15 2v7z"/>
                </svg>
              </button>
            </div>
          </>
        ) : (
          <div className="empty-state">Select a group</div>
        )}
      </div>
    </div>
  )
}