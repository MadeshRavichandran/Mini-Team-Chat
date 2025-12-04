//OnlineUsers.jsx
export default function OnlineUsers({ onlineUserIds, me }) {
  return (
    <div>
      <h4>Online</h4>
      <ul>
        {onlineUserIds.map(u => <li key={u}>{u === me ? `${me} (you)` : u}</li>)}
      </ul>
    </div>
  );
}
