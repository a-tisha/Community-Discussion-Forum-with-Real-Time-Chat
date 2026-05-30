import React, { useState, useEffect } from 'react';
import ChatRoom from '../components/ChatRoom';

export default function DiscussionDetail({ token, user, threadId, onBack }) {
  const [thread, setThread] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');

  const fetchThreadData = async () => {
    try {
      const res = await fetch('http://localhost:3001/api/discussions');
      if (res.ok) {
        const data = await res.json();
        const target = data.find(t => t._id === threadId);
        setThread(target);
      }
      const commentRes = await fetch(`http://localhost:3001/api/comments/${threadId}`);
      if (commentRes.ok) setComments(await commentRes.json());
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => { fetchThreadData(); }, [threadId]);

  const handlePostComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    try {
      const res = await fetch(`http://localhost:3001/api/comments/${threadId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ text: commentText })
      });
      if (res.ok) {
        setCommentText('');
        fetchThreadData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (!thread) return <div style={{ padding: '40px', textAlign: 'center' }}>Synchronizing stream artifacts...</div>;

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '40px' }}>
      <button onClick={onBack} style={{ padding: '8px 16px', backgroundColor: '#fff', border: '1px solid #cbd5e1', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', marginBottom: '24px' }}>
        ⬅️ Return to Platform Dashboard
      </button>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 450px', gap: '32px', alignItems: 'start' }}>
        
        {/* Thread Info and Forum Comments Layer */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div style={{ backgroundColor: '#fff', padding: '32px', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
            <span style={{ fontSize: '11px', backgroundColor: '#eff6ff', color: '#2563eb', padding: '4px 10px', borderRadius: '6px', fontWeight: '700' }}>{thread.category}</span>
            <h2 style={{ margin: '12px 0 8px 0', fontSize: '24px', color: '#0f172a' }}>{thread.title}</h2>
            <div style={{ fontSize: '13px', color: '#94a3b8', marginBottom: '20px' }}>Authored by {thread.authorName}</div>
            <p style={{ margin: 0, fontSize: '15px', color: '#334155', lineHeight: '1.6' }}>{thread.description}</p>
          </div>

          <div style={{ backgroundColor: '#fff', padding: '32px', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
            <h3 style={{ margin: '0 0 20px 0', fontSize: '16px', color: '#1e293b' }}>Persistent Commentary Stream</h3>
            
            <form onSubmit={handlePostComment} style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
              <textarea placeholder="Write a response to this thread..." required rows="3" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box', fontFamily: 'inherit' }} value={commentText} onChange={e => setCommentText(e.target.value)} />
              <button type="submit" style={{ alignSelf: 'flex-end', backgroundColor: '#2563eb', color: '#fff', border: 'none', padding: '8px 20px', borderRadius: '8px', fontWeight: '600', cursor: 'pointer' }}>Post Commentary</button>
            </form>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {comments.map(c => (
                <div key={c._id} style={{ borderLeft: '3px solid #cbd5e1', paddingLeft: '16px', margin: '4px 0' }}>
                  <div style={{ fontSize: '12px', fontWeight: '700', color: '#475569' }}>{c.authorName}</div>
                  <p style={{ margin: '4px 0 0 0', fontSize: '14px', color: '#334155' }}>{c.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Real-time Subsystem Sidecar Component */}
        <div>
          <ChatRoom roomId={thread._id} user={user} />
        </div>

      </div>
    </div>
  );
}