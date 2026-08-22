import { query } from '../db/pool.js';
import { calculateTripBudget, getTripContext } from '../services/tripContext.js';
import { askGemini, relevantContext } from '../services/gemini.js';
import { getWeather } from '../services/maps.js';

async function ownedConversation(id, userId) {
  const result = await query('SELECT * FROM ai_conversations WHERE id = $1 AND user_id = $2', [id, userId]);
  return result.rows[0];
}

export async function createConversation(req, res) {
  const { tripId = null, title = 'New conversation' } = req.body;
  const result = await query('INSERT INTO ai_conversations (user_id, trip_id, title) VALUES ($1, $2, $3) RETURNING *', [req.user.id, tripId, title]);
  res.status(201).json(result.rows[0]);
}

export async function listConversations(req, res) {
  const result = await query('SELECT * FROM ai_conversations WHERE user_id = $1 ORDER BY updated_at DESC', [req.user.id]);
  res.json(result.rows);
}

export async function getMessages(req, res) {
  if (!await ownedConversation(req.params.id, req.user.id)) return res.status(404).json({ success: false, message: 'Conversation not found.' });
  const result = await query('SELECT id, role, content, created_at FROM ai_messages WHERE conversation_id = $1 ORDER BY created_at', [req.params.id]);
  res.json(result.rows);
}

export async function deleteConversation(req, res) {
  const result = await query('DELETE FROM ai_conversations WHERE id = $1 AND user_id = $2 RETURNING id', [req.params.id, req.user.id]);
  if (!result.rows[0]) return res.status(404).json({ success: false, message: 'Conversation not found.' });
  res.status(204).end();
}

export async function chat(req, res) {
  const { message, tripId = null, conversationId = null } = req.body;
  let conversation = conversationId ? await ownedConversation(conversationId, req.user.id) : null;
  if (conversationId && !conversation) return res.status(404).json({ success: false, message: 'Conversation not found.' });
  if (!conversation) {
    const created = await query('INSERT INTO ai_conversations (user_id, trip_id, title) VALUES ($1, $2, $3) RETURNING *', [req.user.id, tripId, message.slice(0, 60)]);
    conversation = created.rows[0];
  }
  const fullContext = conversation.trip_id ? await getTripContext(conversation.trip_id, req.user.id) : { user: req.user };
  if (conversation.trip_id && !fullContext) return res.status(404).json({ success: false, message: 'Trip not found.' });
  const budget = conversation.trip_id && /budget|spent|expense|cost|over budget/i.test(message) ? await calculateTripBudget(conversation.trip_id, req.user.id) : null;
  const historyResult = await query('SELECT role, content FROM ai_messages WHERE conversation_id = $1 ORDER BY created_at DESC LIMIT 12', [conversation.id]);
  const answer = await askGemini(message, relevantContext(message, fullContext, budget), historyResult.rows.reverse());
  await query('INSERT INTO ai_messages (conversation_id, role, content) VALUES ($1, $2, $3)', [conversation.id, 'user', message]);
  await query('INSERT INTO ai_messages (conversation_id, role, content) VALUES ($1, $2, $3)', [conversation.id, 'assistant', answer]);
  await query('UPDATE ai_conversations SET updated_at = NOW() WHERE id = $1', [conversation.id]);
  res.json({ success: true, message: answer, conversationId: conversation.id, suggestions: ['Optimize my itinerary', 'Show cheaper alternatives', 'Check weather'] });
}

export async function budget(req, res) {
  const result = await calculateTripBudget(req.params.tripId, req.user.id);
  if (!result) return res.status(404).json({ success: false, message: 'Trip not found.' });
  res.json(result);
}

export async function weather(req, res) {
  const result = await getWeather(req.query.latitude, req.query.longitude, req.query.startDate, req.query.endDate);
  res.json(result);
}
