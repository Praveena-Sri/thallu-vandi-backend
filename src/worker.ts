import { supabase } from './supabase';
import { sendNotificationToUser } from './services/push';
import { haversine } from './services/geo';

async function notifyStartedSelling() {
  const since = new Date(Date.now() - 60_000).toISOString();
  const { data: locs, error } = await supabase
    .from('vendor_locations')
    .select('vendor_id, lat, lng, started_selling, vendors(display_name)')
    .gte('updated_at', since)
    .eq('started_selling', true);

  if (error || !locs?.length) return;

  for (const loc of locs) {
    // Find users who favorited this vendor
    const { data: favs } = await supabase
      .from('user_favorites')
      .select('user_id')
      .eq('vendor_id',loc.vendor_id);
    const users = favs || [];

    // Fetch each user’s lat/lng
    for (const u of users) {
      const { data: profile } = await supabase
        .from('user_profiles')
        .select('lat, lng')
        .eq('user_id', u.user_id)
        .single();
      if (!profile?.lat || !profile?.lng) continue;

      const distance = haversine(profile.lat, profile.lng, loc.lat, loc.lng);
      if (distance <= 1) {
        await sendNotificationToUser(u.user_id, {
          title: 'Vendor nearby',
          body: `${loc.vendors[0].display_name} started selling near you`
        });
      }
    }
  }
}

async function run() {
  await notifyStartedSelling();
  setTimeout(run, 60_000);
}
run();
