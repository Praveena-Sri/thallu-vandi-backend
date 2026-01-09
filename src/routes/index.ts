import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { supabase } from '../supabase';
import {
  profileUpdateSchema,
  favoriteSchema,
  preorderSchema,
  pushSubscriptionSchema
} from '../schemas';
import { findNearbyVendors } from '../services/geo';
import { sendNotificationToUser } from '../services/push';

export const router = Router();



/* ---------- Profile ---------- */

router.get('/me', requireAuth, async (req, res) => {
  const userId = (req as any).userId;

  const { data, error } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('user_id', userId)
    .single();

  if (error && error.code !== 'PGRST116') {
    return res.status(500).json({ error: error.message });
  }

  res.json(data || null);
});

router.put('/me', requireAuth, async (req, res) => {
  const parsed = profileUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues });
  }

  const userId = (req as any).userId;

  const { data, error } = await supabase
    .from('user_profiles')
    .upsert({ ...parsed.data, user_id: userId })
    .select('*')
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

/* ---------- Favorites ---------- */

router.post('/me/favorites', requireAuth, async (req, res) => {
  const parsed = favoriteSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues });
  }

  const userId = (req as any).userId;

  const { error } = await supabase.from('user_favorites').insert({
    user_id: userId,
    vendor_id: parsed.data.vendor_id
  });

  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json({ ok: true });
});

/* ---------- Push ---------- */

router.post('/push/subscribe', requireAuth, async (req, res) => {
  const parsed = pushSubscriptionSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues });
  }

  const userId = (req as any).userId;

  const { error } = await supabase.from('push_subscriptions').insert({
    user_id: userId,
    endpoint: parsed.data.endpoint,
    p256dh: parsed.data.keys.p256dh,
    auth: parsed.data.keys.auth
  });

  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json({ ok: true });
});

router.post('/notify-test', requireAuth, async (req, res) => {
  const userId = (req as any).userId;
  const ok = await sendNotificationToUser(userId, {
    title: 'Thallu Vandi',
    body: 'Test notification'
  });
  res.json({ ok });
});
