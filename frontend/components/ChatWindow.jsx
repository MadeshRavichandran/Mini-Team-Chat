//ChatWindow.jsx
export default function ChatWindow({ messages, currentUserId }) {
  return (
    <div className="messages">
      {messages.map(msg => (
        <div className={`message ${msg.senderId._id === currentUserId ? 'mine' : ''}`} key={msg._id}>
          <div className="meta"><strong>{msg.senderId?.name}</strong> <small>{new Date(msg.createdAt).toLocaleString()}</small></div>
          <div>{msg.text}</div>
        </div>
      ))}
    </div>
  );
}
