import { cookies } from "next/headers";
import { createServerClient } from "@supabase/auth-helpers-nextjs";
import type { Database } from "@/types/database";

type CookieStore = Awaited<ReturnType<typeof cookies>>;

type CookieToSet = {
  name: string;
  value: string;
  options: {
    domain?: string;
    expires?: Date;
    httpOnly?: boolean;
    maxAge?: number;
    path?: string;
    sameSite?: "strict" | "lax" | "none";
    secure?: boolean;
  };
};

function adapter(cookieStore: CookieStore) {
  return {
    getAll() {
      return cookieStore.getAll().map(({ name, value }) => ({ name, value }));
    },
    setAll(cookiesToSet: CookieToSet[]) {
      if (typeof cookieStore.set !== "function") {
        return;
      }

      cookiesToSet.forEach(({ name, value, options }) => {
        cookieStore.set({
          name,
          value,
          ...options,
        });
      });
    },
  };
}

export async function createSupabaseServerClient(
  cookieStore?: CookieStore,
) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY",
    );
  }

  const store = cookieStore ?? (await cookies());

  return createServerClient<Database>(supabaseUrl, supabaseAnonKey, {
    cookies: adapter(store),
  });
}
