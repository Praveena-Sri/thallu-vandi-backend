import { z } from 'zod';

export const profileUpdateSchema = z.object({
  name: z.string().min(1),
  phone: z.string().min(10).max(15),
  address_line1: z.string().min(1),
  address_line2: z.string().optional(),
  city: z.string().min(1),
  state: z.string().min(1),
  pincode: z.string().min(4).max(10),
  lat: z.number(),
  lng: z.number()
});

export const favoriteSchema = z.object({ vendor_id: z.string().uuid() });

export const preorderSchema = z.object({
  vendor_id: z.string().uuid(),
  scheduled_date: z.string().optional(), // YYYY-MM-DD
  note: z.string().optional(),
  items: z.array(z.object({
    product_name: z.string().min(1),
    unit: z.string().optional(),
    quantity: z.number().positive(),
    max_price: z.number().positive().optional()
  })).min(1)
});

export const pushSubscriptionSchema = z.object({
  endpoint: z.string().url(),
  keys: z.object({
    p256dh: z.string().min(1),
    auth: z.string().min(1)
  })
});
