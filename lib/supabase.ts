import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export function supabase() {
  if (!url || !key) throw new Error("Supabase ayarları eksik. .env.local dosyasını yapılandırın.");
  return createClient(url, key);
}