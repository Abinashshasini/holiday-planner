// Reads Supabase settings from the environment with a clear message when one is missing.
function need(name: string, value: string | undefined): string {
  if (!value) throw new Error(`${name} is not set. Add it to .env.local (see .env.example).`);
  return value;
}

export const supabaseUrl = () => need("NEXT_PUBLIC_SUPABASE_URL", process.env.NEXT_PUBLIC_SUPABASE_URL);
export const supabasePublishableKey = () =>
  need("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
export const supabaseSecretKey = () => need("SUPABASE_SECRET_KEY", process.env.SUPABASE_SECRET_KEY);
