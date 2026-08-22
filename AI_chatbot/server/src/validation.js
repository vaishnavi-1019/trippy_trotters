import { z } from 'zod';

export const chatSchema = z.object({
  message: z.string().trim().min(1).max(4000),
  tripId: z.string().uuid().nullable().optional(),
  conversationId: z.string().uuid().nullable().optional()
});
export const conversationSchema = z.object({ tripId: z.string().uuid().nullable().optional(), title: z.string().trim().min(1).max(160).optional() });
export const expenseSchema = z.object({ category: z.string().trim().min(1).max(80), amount: z.number().positive(), notes: z.string().max(300).optional() });
