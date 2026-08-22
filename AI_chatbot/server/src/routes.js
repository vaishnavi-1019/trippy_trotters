import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { requireAuth } from './middleware/auth.js';
import { chat, createConversation, listConversations, getMessages, deleteConversation, budget, weather } from './controllers/ai.js';
import { calculateRoute } from './services/maps.js';
import { chatSchema, conversationSchema } from './validation.js';

const router = Router();
const aiLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: Number(process.env.AI_REQUESTS_PER_HOUR || 20), standardHeaders: 'draft-8', message: { success: false, message: 'AI usage limit reached. Please try again later.' } });
const validate = (schema) => (req, res, next) => { const parsed = schema.safeParse(req.body); if (!parsed.success) return res.status(400).json({ success: false, message: 'Invalid request.', errors: parsed.error.flatten() }); req.body = parsed.data; next(); };

router.use(requireAuth);
router.post('/ai/chat', aiLimiter, validate(chatSchema), chat);
router.get('/ai/conversations', listConversations);
router.post('/ai/conversations', validate(conversationSchema), createConversation);
router.get('/ai/conversations/:id/messages', getMessages);
router.delete('/ai/conversations/:id', deleteConversation);
router.post('/ai/clear', async (req, res, next) => { try { await import('./db/pool.js').then(({ query }) => query('DELETE FROM ai_conversations WHERE user_id = $1', [req.user.id])); res.status(204).end(); } catch (error) { next(error); } });
router.get('/trips/:tripId/budget', budget);
router.get('/maps/route', async (req, res, next) => { try { res.json(await calculateRoute(req.query.origin, req.query.destination)); } catch (error) { next(error); } });
router.get('/weather', async (req, res, next) => { try { await weather(req, res); } catch (error) { next(error); } });
export default router;
