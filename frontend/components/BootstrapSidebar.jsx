// frontend/components/BootstrapSidebar.jsx
import React from 'react';
import Link from 'next/link';

export default function BootstrapSidebar({ channels = [], onCreate, onLogout }) {
  return (
    <div className="bg-dark text-white p-3 rounded" style={{height: '100%'}}>
      <div className="d-flex align-items-center mb-3">
        <div className="bg-primary rounded-circle d-flex align-items-center justify-content-center text-white" style={{width:42,height:42}}>S</div>
        <h5 className="ms-2 mb-0">Mini Chat</h5>
        <div style={{marginLeft:'auto'}}>
          <button className="btn btn-sm btn-outline-light" onClick={() => onLogout && onLogout()}>Logout</button>
        </div>
      </div>

      <div className="mb-3">
        <div className="input-group">
          <input id="new-channel-name" className="form-control form-control-sm" placeholder="New channel" />
          <button className="btn btn-primary btn-sm" type="button" onClick={() => {
            const name = document.getElementById('new-channel-name').value.trim();
            if (!name) return alert('Enter name');
            onCreate && onCreate(name);
            document.getElementById('new-channel-name').value = '';
          }}>Create</button>
        </div>
      </div>

      <div className="text-muted small mb-2">Channels</div>
      <ul className="list-unstyled">
        {channels.map(c => (
          <li key={c.id} className="mb-1">
            <Link href={`/channels/${c.id}`} className="d-flex justify-content-between align-items-center text-decoration-none text-white p-2 rounded">
              <div>
                <strong>{c.name}</strong>
                <div className="text-muted small">{c.membersCount} members</div>
              </div>
              <div className="text-muted">#</div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
