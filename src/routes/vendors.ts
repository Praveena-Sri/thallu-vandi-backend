import { Router } from 'express';
import { supabase } from '../supabase';

const router = Router();

router.get("/", async (_req, res) => {
  const { data, error } = await supabase
    .from("vendors")
    .select(`
      id,
      name,
      vendor_products (
        id,
        product_name,
        unit,
        price,
        available_date
      )
    `)
    .order("name", { ascending: true });

  if (error) {
    console.error("Vendors fetch error:", error);
    return res.status(500).json({ error: error.message });
  }

  res.json(data);
});

export default router;
