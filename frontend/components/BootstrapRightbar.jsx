// BootstrapRightbar.jsx
import React from 'react';

export default function BootstrapRightbar({ online = [], meId }) {
  return (
    <div className="bg-dark text-white p-3 rounded" style={{height:'100%'}}>
      <h6>Members</h6>
      <ul className="list-unstyled">
        {online.length === 0 && <li className="small text-muted">No one online</li>}
        {online.map(u => (
          <li key={u} className="d-flex align-items-center gap-2 py-2">
            <div className="bg-primary rounded-circle text-white d-flex align-items-center justify-content-center" style={{width:36,height:36}}>{(u?.charAt?.(0) || 'U').toUpperCase()}</div>
            <div>
              <div className="small mb-0">{u === meId ? 'You' : u}</div>
              <div className="small text-muted">{u === meId ? 'this device' : 'online'}</div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
