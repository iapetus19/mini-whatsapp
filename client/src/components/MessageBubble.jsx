import './MessageBubble.css'

export default function MessageBubble({ message, activeUser }) {
  const isMine = message.sender === activeUser.username

  return (
    <div className={`bubble-wrapper ${isMine ? 'mine' : 'theirs'}`}>
      <div className={`bubble ${isMine ? 'mine' : 'theirs'}`}>
        <p>{message.message_text}</p>
        <span className="time">
          {new Date(message.sent_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
    </div>
  )
}