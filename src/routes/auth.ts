import { Router } from "express";
import jwt from "jsonwebtoken";
import { supabase } from "../supabase";

const router = Router();

router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password required" });
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.session) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const token = data.session.access_token;

  res.json({
    token,
    user: {
      email: data.user.email,
      id: data.user.id,
    },
  });
});

export default router;
