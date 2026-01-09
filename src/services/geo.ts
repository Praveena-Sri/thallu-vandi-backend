import { supabase } from '../supabase';

export function haversine(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // radius of Earth in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

type VendorLoc = {
  vendor_id: string;
  latitude: number;
  longitude: number;
  vendors: {
    name: string;
  }[];
};

export async function findNearbyVendors(
  userLat: number,
  userLng: number,
  radiusKm: number
) {
  const delta = radiusKm / 111; // rough bounding box

  const { data, error } = await supabase
    .from('vendor_locations')
    .select(`
      vendor_id,
      latitude,
      longitude,
      vendors(name)
    `)
    .gte('latitude', userLat - delta)
    .lte('latitude', userLat + delta)
    .gte('longitude', userLng - delta)
    .lte('longitude', userLng + delta);

  if (error) throw new Error(error.message);

  const rows: VendorLoc[] = data ?? [];

  return rows
    .map(v => ({
      ...v,
      distanceKm: haversine(userLat, userLng, v.latitude, v.longitude)
    }))
    .filter(v => v.distanceKm <= radiusKm);
}
