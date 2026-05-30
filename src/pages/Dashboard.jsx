import React, { useState, useEffect } from 'react';

export default function Dashboard({ token, user, onLogout, onSelectThread }) {
  const [threads, setThreads] = useState([]);
  const [form, setForm] = useState({ title: '', description: '', category: 'General' });

  const fetchThreads = async () => {
    try {
      const res = await fetch('http://localhost:3001/api/discussions');
      if (res.ok) setThreads(await res.json());
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => { fetchThreads(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:3001/api/discussions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(form)
      });
      if (res.ok) {
        setForm({ title: '', description: '', category: 'General' });
        fetchThreads();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpvote = async (id, e) => {
    e.stopPropagation();
    try {
      await fetch(`http://localhost:3001/api/discussions/${id}/upvote`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      fetchThreads();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div>
      <nav style={{ backgroundColor: '#0f172a', padding: '16px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#fff' }}>
        <h2 style={{ margin: 0, fontSize: '18px' }}>Community Core Node Platform</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <span style={{ fontSize: '14px', color: '#94a3b8' }}>Authorized Identity: <b>{user.name}</b></span>
          <button onClick={onLogout} style={{ padding: '6px 14px', backgroundColor: '#e11d48', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' }}>Disconnect</button>
        </div>
      </nav>

      <div style={{ maxWidth: '1200px', margin: '40px auto', padding: '0 20px', display: 'grid', gridTemplateColumns: '1fr 400px', gap: '32px' }}>
        <div>
          <h3 style={{ margin: '0 0 20px 0', color: '#1e293b' }}>Active Distributed Threads</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {threads.map(t => (
              <div key={t._id} onClick={() => onSelectThread(t._id)} style={{ backgroundColor: '#fff', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <span style={{ fontSize: '11px', backgroundColor: '#f1f5f9', color: '#475569', padding: '3px 8px', borderRadius: '6px', fontWeight: '600' }}>{t.category}</span>
                  <h4 style={{ margin: '8px 0 4px 0', fontSize: '18px', color: '#0f172a' }}>{t.title}</h4>
                  <p style={{ margin: 0, fontSize: '14px', color: '#64748b' }}>{t.description.substring(0, 120)}...</p>
                  <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '12px' }}>Initiated by {t.authorName}</div>
                </div>
                <button onClick={(e) => handleUpvote(t._id, e)} style={{ border: '1px solid #cbd5e1', backgroundColor: t.upvotes.includes(user.id) ? '#eff6ff' : '#fff', padding: '8px 14px', borderRadius: '8px', cursor: 'pointer' }}>
                  🔺 {t.upvotes.length}
                </button>
              </div>
            ))}
          </div>
        </div>

        <div style={{ backgroundColor: '#fff', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0', height: 'fit-content' }}>
          <h3 style={{ margin: '0 0 20px 0', color: '#1e293b' }}>Broadcast New Discussion</h3>
          <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', marginBottom: '6px' }}>Topic Title</label>
              <input type="text" required style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} value={form.title} onChange={e => setForm({...form, title: e.target.value})} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', marginBottom: '6px' }}>Routing Category</label>
              <select style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: '#fff' }} value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
                {['General', 'Development', 'Design', 'Jobs', 'Announcements'].map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', marginBottom: '6px' }}>Detailed Context Description</label>
              <textarea required rows="4" style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box', fontFamily: 'inherit' }} value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
            </div>
            <button type="submit" style={{ backgroundColor: '#059669', color: '#fff', border: 'none', padding: '12px', borderRadius: '8px', fontWeight: '600', cursor: 'pointer' }}>Publish Platform Node</button>
          </form>
        </div>
      </div>
    </div>
  );
}