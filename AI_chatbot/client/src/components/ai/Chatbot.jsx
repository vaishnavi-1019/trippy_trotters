import { useEffect, useState } from 'react';
import { useChat } from '../../hooks/useChat.js';
import { ChatMessage } from './ChatMessage.jsx';
import { QuickActions } from './QuickActions.jsx';
import './chatbot.css';

export function Chatbot({ tripId = null }) {
  const [open, setOpen] = useState(false); const [fullscreen, setFullscreen] = useState(false); const [draft, setDraft] = useState('');
  const { messages, loading, error, send, clear } = useChat(tripId);
  useEffect(() => { document.body.style.overflow = fullscreen ? 'hidden' : ''; return () => { document.body.style.overflow = ''; }; }, [fullscreen]);
  async function submit(event) { event.preventDefault(); const value = draft; setDraft(''); await send(value); }
  return <>
    <button className="gt-launcher" type="button" onClick={() => setOpen(true)} aria-label="Open GlobeTrotter AI">✦</button>
    {open && <section className={`gt-chat${fullscreen ? ' gt-chat-fullscreen' : ''}`} aria-label="GlobeTrotter AI">
      <header><div className="gt-brand-lockup"><span className="gt-spark">✦</span><div><strong>GlobeTrotter AI</strong><small>Your personal travel planner</small></div></div><div className="gt-header-actions"><button type="button" onClick={clear} title="Clear conversation" aria-label="Clear conversation">↺</button><button type="button" onClick={() => setFullscreen((value) => !value)} title={fullscreen ? 'Exit full screen' : 'Open full screen'} aria-label={fullscreen ? 'Exit full screen' : 'Open full screen'}>{fullscreen ? '↙' : '↗'}</button><button type="button" onClick={() => { setOpen(false); setFullscreen(false); }} title="Close" aria-label="Close">×</button></div></header>
      <main>{messages.length === 0 && <><div className="gt-welcome"><span className="gt-welcome-kicker">Your trip, made clearer</span><h2>Where will your curiosity take you?</h2><p>Ask for a route, a smarter itinerary, a budget check, or a little inspiration.</p></div><div className="gt-mode"><span /> Demo mode · answers are ready to try</div><QuickActions onSelect={send} /></>}{messages.map((message, index) => <ChatMessage message={message} key={`${message.role}-${index}`} />)}{loading && <div className="gt-thinking"><span className="gt-thinking-dots">•••</span> GlobeTrotter AI is thinking...</div>}{error && <div className="gt-error">{error}</div>}</main>
      <form onSubmit={submit}><textarea value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Ask about your trip..." rows="1" onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); submit(event); } }} /><button disabled={!draft.trim() || loading} type="submit">Send</button></form>
    </section>}
  </>;
}
