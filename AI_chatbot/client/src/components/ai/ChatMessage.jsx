import ReactMarkdown from 'react-markdown';

export function ChatMessage({ message }) {
  return <div className={`gt-message gt-message-${message.role}`}><ReactMarkdown>{message.content}</ReactMarkdown>{message.suggestions?.length > 0 && <div className="gt-suggestions">{message.suggestions.map((item) => <span key={item}>{item}</span>)}</div>}</div>;
}
