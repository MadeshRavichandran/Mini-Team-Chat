// BootstrapMessageList.jsx
import React, { useEffect, useRef } from 'react';

export default function BootstrapMessageList({ messages = [], meId }) {
  const endRef = useRef();
  useEffect(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), [messages]);

  return (
    <div style={{overflowY:'auto', height: '100%', padding: '1rem', display:'flex', flexDirection:'column', gap:'0.75rem'}}>
      {messages.map(m => {
        const mine = m.senderId?._id === meId;
        return (
          <div key={m._id} className={`d-flex ${mine ? 'justify-content-end' : 'justify-content-start'}`}>
            <div className={`p-2 rounded ${mine ? 'bg-primary text-white' : 'bg-light text-dark'}`} style={{maxWidth:'70%'}}>
              <div className="small text-muted">{m.senderId?.name} • {m.createdAt ? new Date(m.createdAt).toLocaleString() : ''}</div>
              <div style={{marginTop:6}}>{m.text}</div>
            </div>
          </div>
        );
      })}
      <div ref={endRef} />
    </div>
  );
}
