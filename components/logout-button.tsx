"use client";

import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

// Shared with the mobile nav menu so both log out the same way.
export function useLogout() {
  const router = useRouter();

  return async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/auth/login");
    // Re-render server components (the navbar in the layout) without the session.
    router.refresh();
  };
}

export function LogoutButton() {
  const logout = useLogout();

  return (
    <Button variant="outline" size="sm" onClick={logout}>
      Log out
    </Button>
  );
}
