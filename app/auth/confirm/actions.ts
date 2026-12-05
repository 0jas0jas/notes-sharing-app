"use server";

import { createClient } from "@/lib/supabase/server";
import { type EmailOtpType } from "@supabase/supabase-js";
import { redirect } from "next/navigation";

// Only allow redirects inside our own site ("/dashboard"), never "//evil.com" or "https://...".
function safeNext(next: FormDataEntryValue | null) {
  if (typeof next === "string" && next.startsWith("/") && !next.startsWith("//")) {
    return next;
  }
  return "/dashboard";
}

// Runs only when someone presses the button. Email scanners (McGill's Microsoft Defender)
// open every link in an email, which used to confirm accounts on its own.
// They don't submit forms, so the token is only used up by a real person.
export async function confirmEmail(formData: FormData) {
  const token_hash = formData.get("token_hash");
  const type = formData.get("type");

  if (typeof token_hash !== "string" || typeof type !== "string" || !token_hash || !type) {
    redirect("/auth/error?error=No token hash or type");
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({
    type: type as EmailOtpType,
    token_hash,
  });

  if (error) {
    redirect(`/auth/error?error=${encodeURIComponent(error.message)}`);
  }

  redirect(safeNext(formData.get("next")));
}
