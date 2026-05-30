import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';

export default function ChatRoom({ roomId, user }) {
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [typer, setTyper] = useState('');
  const socketRef = useRef(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    socketRef.current = io('http://localhost:3001');

    socketRef.current.emit('room:join', { roomId, userName: user.name });

    socketRef.current.on('room:history', (history) => setMessages(history));
    socketRef.current.on('message:new', (msg) => setMessages(prev => [...prev, msg]));
    socketRef.current.on('presence:update', (users) => setOnlineUsers(users));
    
    socketRef.current.on('typing:sync', ({ userName, isTyping }) => {
      setTyper(isTyping ? userName : '');
    });

    return () => {
      socketRef.current.disconnect();
    };
  }, [roomId, user.name]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleInputChange = (e) => {
    setInputText(e.target.value);
    socketRef.current.emit('typing:state', { 
      roomId, 
      userName: user.name, 
      isTyping: e.target.value.length > 0 
    });
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    socketRef.current.emit('message:send', {
      roomId,
      userId: user.id,
      authorName: user.name,
      text: inputText
    });

    socketRef.current.emit('typing:state', { roomId, userName: user.name, isTyping: false });
    setInputText('');
  };

  return (
    <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', height: '600px', overflow: 'hidden' }}>
      <div style={{ backgroundColor: '#0f172a', padding: '16px 24px', color: '#ffffff', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h4 style={{ margin: 0, fontSize: '15px' }}>Live Synchronization Workspace</h4>
          <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px' }}>
            {typer ? `⚠️ ${typer} is editing terminal input...` : 'All connection modules active.'}
          </div>
        </div>
        <span style={{ fontSize: '12px', backgroundColor: '#334155', padding: '4px 10px', borderRadius: '20px' }}>
          🟢 {onlineUsers.length} Active
        </span>
      </div>

      <div style={{ flex: 1, padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px', backgroundColor: '#f8fafc' }}>
        {messages.map((m, idx) => (
          <div key={m._id || idx} style={{ alignSelf: m.userId === user.id ? 'flex-end' : 'flex-start', maxWidth: '75%' }}>
            <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '3px', marginLeft: '4px' }}>{m.authorName}</div>
            <div style={{ padding: '10px 14px', borderRadius: '12px', fontSize: '14px', backgroundColor: m.userId === user.id ? '#2563eb' : '#e2e8f0', color: m.userId === user.id ? '#ffffff' : '#0f172a' }}>
              {m.text}
            </div>
          </div>
        ))}
        <div ref={scrollRef} />
      </div>

      <form onSubmit={handleSend} style={{ display: 'flex', padding: '16px', borderTop: '1px solid #e2e8f0', gap: '12px' }}>
        <input 
          type="text" 
          placeholder="Transmit real-time payload message..." 
          style={{ flex: 1, padding: '10px 14px', borderRadius: '10px', border: '1px solid #cbd5e1' }}
          value={inputText}
          onChange={handleInputChange}
        />
        <button type="submit" style={{ backgroundColor: '#2563eb', color: '#ffffff', border: 'none', padding: '0 20px', borderRadius: '10px', fontWeight: '600', cursor: 'pointer' }}>
          Transmit
        </button>
      </form>
    </div>
  );
}