// BootstrapComposer.jsx
import React from 'react';

export default function BootstrapComposer({ text, setText, onSend }) {
  return (
    <form className="d-flex gap-2 p-2 border-top" onSubmit={(e) => { e.preventDefault(); onSend && onSend(); }}>
      <input className="form-control" placeholder="Write a message..." value={text} onChange={e => setText(e.target.value)} />
      <button className="btn btn-primary" type="submit">Send</button>
    </form>
  );
}
