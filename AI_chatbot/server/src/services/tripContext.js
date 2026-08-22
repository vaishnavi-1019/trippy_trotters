import { query } from '../db/pool.js';

export async function getTripContext(tripId, userId) {
  const tripResult = await query(`SELECT t.id, t.name, t.description, t.start_date, t.end_date, t.budget
    FROM trips t WHERE t.id = $1 AND t.user_id = $2`, [tripId, userId]);
  const trip = tripResult.rows[0];
  if (!trip) return null;
  const [stops, activities, expenses] = await Promise.all([
    query(`SELECT ts.id, c.name AS city, c.country, ts.arrival_date, ts.departure_date
      FROM trip_stops ts JOIN cities c ON c.id = ts.city_id WHERE ts.trip_id = $1 ORDER BY ts.sequence_order`, [tripId]),
    query(`SELECT sa.id, a.name, a.type, a.estimated_cost AS cost, sa.scheduled_day AS date, sa.scheduled_time AS time, c.name AS city
      FROM stop_activities sa JOIN activities a ON a.id = sa.activity_id JOIN trip_stops ts ON ts.id = sa.stop_id
      JOIN cities c ON c.id = ts.city_id WHERE ts.trip_id = $1 ORDER BY sa.scheduled_day, sa.scheduled_time`, [tripId]),
    query(`SELECT category, COALESCE(SUM(amount), 0)::float AS amount FROM expenses WHERE trip_id = $1 GROUP BY category ORDER BY category`, [tripId])
  ]);
  return { trip, stops: stops.rows, activities: activities.rows, expenses: expenses.rows };
}

export async function calculateTripBudget(tripId, userId) {
  const context = await getTripContext(tripId, userId);
  if (!context) return null;
  const byCategory = Object.fromEntries(context.expenses.map((item) => [item.category, Number(item.amount)]));
  const total = Object.values(byCategory).reduce((sum, value) => sum + value, 0);
  const days = Math.max(Math.ceil((new Date(context.trip.end_date) - new Date(context.trip.start_date)) / 86400000) + 1, 1);
  const budget = context.trip.budget === null ? null : Number(context.trip.budget);
  return { total, byCategory, averagePerDay: Number((total / days).toFixed(2)), budget, remaining: budget === null ? null : budget - total, overBudget: budget !== null && total > budget };
}

export async function getTripStops(tripId, userId) {
  const context = await getTripContext(tripId, userId);
  return context?.stops || null;
}

export async function getTripActivities(tripId, userId) {
  const context = await getTripContext(tripId, userId);
  return context?.activities || null;
}

export async function getTripExpenses(tripId, userId) {
  const context = await getTripContext(tripId, userId);
  return context?.expenses || null;
}

export async function getUserSavedCities(userId) {
  const result = await query(`SELECT c.id, c.name, c.country, c.latitude, c.longitude
    FROM saved_cities sc JOIN cities c ON c.id = sc.city_id WHERE sc.user_id = $1 ORDER BY c.name`, [userId]);
  return result.rows;
}

export function calculateDayActivityLoad(context, day) {
  const items = context.activities.filter((activity) => String(activity.date) === day);
  return { date: day, activityCount: items.length, estimatedHours: items.length * 2, activities: items };
}
