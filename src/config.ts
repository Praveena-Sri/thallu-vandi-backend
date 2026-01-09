import { config as loadEnv } from 'dotenv';
loadEnv();

export const env = {
  supabaseUrl: process.env.SUPABASE_URL || '',
  supabaseServiceKey: process.env.SUPABASE_SERVICE_KEY || '',
  appOrigin: process.env.APP_ORIGIN || '',
  port: parseInt(process.env.PORT || '4000', 10),
  vapidPublicKey: process.env.VAPID_PUBLIC_KEY || '',
  vapidPrivateKey: process.env.VAPID_PRIVATE_KEY || '',
  nodeEnv: process.env.NODE_ENV || 'development'
};

if (!env.supabaseUrl || !env.supabaseServiceKey) {
  throw new Error('Missing Supabase env vars');
}
