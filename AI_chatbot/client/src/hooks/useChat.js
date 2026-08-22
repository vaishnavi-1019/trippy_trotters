import { useEffect, useState } from 'react';
import { aiService } from '../services/aiService.js';

function offlineReply(message) {
  const question = message.toLowerCase();
  if (question.includes('budget') || question.includes('cost') || question.includes('spent')) {
    return '**Budget check**\n\nI cannot access your saved expenses while the GlobeTrotter server is offline. Once the API is connected, I will calculate your total, category breakdown, daily average, and remaining budget from PostgreSQL.\n\nFor now, add your trip budget and expenses in the app, then try again.';
  }
  if (question.includes('itinerary') || question.includes('plan') || question.includes('day') || question.includes('activity')) {
    return '**A balanced day in Paris**\n\n- **09:00** — Eiffel Tower\n- **12:00** — Lunch nearby\n- **14:00** — Free time and a relaxed neighborhood walk\n- **17:00** — Seine sunset cruise\n\nThis keeps the day to two main activities with space for travel and rest. Add your trip data later and Gemini will personalize this plan.';
  }
  if (question.includes('weather') || question.includes('route') || question.includes('map')) {
    return '**Live travel data unavailable**\n\nWeather and route details come from the backend providers, so I will not guess them. Start the API and configure the relevant provider key to fetch current results.';
  }
  if (question.includes('compare') || question.includes('paris') || question.includes('rome') || question.includes('city')) {
    return '**Paris or Rome?**\n\nChoose **Paris** for museums, cafés, fashion, and a slower scenic pace. Choose **Rome** for ancient history, lively streets, and iconic landmarks. Your budget and number of days should decide the final choice.';
  }
  return `I can help with destinations, itineraries, activities, budgets, routes, and weather. This is demo mode for now, so your question is answered with travel guidance. Once PostgreSQL and Gemini are connected, I will use your actual trip data.\n\nYour question was: “${message}”`;
}

export function useChat(tripId) {
  const [messages, setMessages] = useState([]);
  const [conversationId, setConversationId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => { setMessages([]); setConversationId(null); }, [tripId]);
  async function send(message) {
    if (!message.trim() || loading) return;
    setError(''); setLoading(true); setMessages((current) => [...current, { role: 'user', content: message }]);
    if (!localStorage.getItem('token')) {
      await new Promise((resolve) => window.setTimeout(resolve, 450));
      setMessages((current) => [...current, { role: 'assistant', content: offlineReply(message) }]);
      setLoading(false);
      return;
    }
    try {
      const result = await aiService.chat({ message: message.trim(), tripId, conversationId });
      setConversationId(result.conversationId); setMessages((current) => [...current, { role: 'assistant', content: result.message, suggestions: result.suggestions }]);
    } catch (requestError) {
      setMessages((current) => [...current, { role: 'assistant', content: offlineReply(message) }]);
      setError('Using offline guidance. Connect the GlobeTrotter API for personalized answers.');
    }
    finally { setLoading(false); }
  }
  async function clear() {
    try { await aiService.clear(); } catch { /* The local conversation can still be cleared. */ }
    setMessages([]); setConversationId(null); setError('');
  }
  return { messages, loading, error, send, clear };
}
