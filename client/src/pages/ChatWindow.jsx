import { useEffect, useState, useRef } from 'react'
import { getConversation, sendMessage } from '../api/index'
import MessageBubble from '../components/MessageBubble'
import './ChatWindow.css'

export default function ChatWindow({ activeUser, selectedChat }) {
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const bottomRef = useRef(null)

  useEffect(() => {
    fetchMessages()
    const interval = setInterval(fetchMessages, 3000)
    return () => clearInterval(interval)
  }, [selectedChat])

  const fetchMessages = async () => {
    try {
      const res = await getConversation(activeUser.id, selectedChat.id)
      setMessages(res.data)
    } catch (err) {
      console.error(err)
    }
  }

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async () => {
    if (!text.trim()) return
    try {
      await sendMessage({
        sender_id: activeUser.id,
        receiver_id: selectedChat.id,
        message_text: text
      })
      setText('')
      fetchMessages()
    } catch (err) {
      console.error(err)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="chat-window">
      <div className="chat-header">
        <div className="avatar">{selectedChat.username[0].toUpperCase()}</div>
        <span className="chat-username">{selectedChat.username}</span>
      </div>

      <div className="messages">
        {messages.map((msg, i) => (
          <MessageBubble
            key={i}
            message={msg}
            isMine={msg.sender === (activeUser)}
            activeUser={activeUser}
          />
        ))}
        <div ref={bottomRef} />
      </div>

      <div className="input-bar">
        <input
          type="text"
          placeholder="iMessage"
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <button onClick={handleSend}>
          <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
            <path d="M2 21l21-9L2 3v7l15 2-15 2v7z"/>
          </svg>
        </button>
      </div>
    </div>
  )
}