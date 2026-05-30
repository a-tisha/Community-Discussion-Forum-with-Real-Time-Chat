import React, { useState } from 'react';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import DiscussionDetail from './pages/DiscussionDetail';

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('forum_token') || '');
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('forum_user') || 'null'));
  const [activeThreadId, setActiveThreadId] = useState(null);

  const handleLogin = (jwt, userData) => {
    localStorage.setItem('forum_token', jwt);
    localStorage.setItem('forum_user', JSON.stringify(userData));
    setToken(jwt);
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('forum_token');
    localStorage.removeItem('forum_user');
    setToken('');
    setUser(null);
    setActiveThreadId(null);
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f1f5f9', fontFamily: 'system-ui, sans-serif', margin: 0 }}>
      {!token ? (
        <Auth onLogin={handleLogin} />
      ) : activeThreadId ? (
        <DiscussionDetail 
          token={token} 
          user={user} 
          threadId={activeThreadId} 
          onBack={() => setActiveThreadId(null)} 
        />
      ) : (
        <Dashboard 
          token={token} 
          user={user} 
          onLogout={handleLogout} 
          onSelectThread={setActiveThreadId} 
        />
      )}
    </div>
  );
}