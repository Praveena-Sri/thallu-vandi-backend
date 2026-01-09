import webpush from 'web-push';
import { env } from '../config';
import { supabase } from '../supabase';

webpush.setVapidDetails(
  'mailto:notify@thallu-vandi.in',
  env.vapidPublicKey,
  env.vapidPrivateKey
);

type Payload = {
  title: string;
  body: string;
  url?: string;
};

export async function sendNotificationToUser(
  userId: string,
  payload: Payload
): Promise<boolean> {
  const { data, error } = await supabase
    .from('push_subscriptions')
    .select('endpoint, p256dh, auth')
    .eq('user_id', userId);

  if (error || !data?.length) return false;

  let anySuccess = false;

  for (const sub of data) {
    try {
      await webpush.sendNotification(
        {
          endpoint: sub.endpoint,
          keys: {
            p256dh: sub.p256dh,
            auth: sub.auth
          }
        } as any,
        JSON.stringify(payload)
      );
      anySuccess = true;
    } catch (err: any) {
      if (err?.statusCode === 404 || err?.statusCode === 410) {
        await supabase
          .from('push_subscriptions')
          .delete()
          .eq('endpoint', sub.endpoint);
      }
    }
  }

  return anySuccess;
}
