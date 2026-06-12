import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders } from "../_shared/cors.ts";

interface CreateUserBody {
  email: string;
  password?: string;      // if omitted → send invite email instead
  displayName?: string;
  role?: "customer" | "vendor" | "admin";
  sendInvite?: boolean;   // explicit flag; true when password is empty
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { persistSession: false } },
    );

    // Verify the caller is an authenticated admin
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("Unauthorized");

    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } },
    );
    const { data: { user: caller }, error: authError } = await supabaseClient.auth.getUser();
    if (authError || !caller) throw new Error("Unauthorized");

    const { data: callerProfile } = await supabaseAdmin
      .from("profiles")
      .select("role")
      .eq("id", caller.id)
      .maybeSingle();
    if (callerProfile?.role !== "admin") throw new Error("Forbidden");

    const body = (await req.json()) as CreateUserBody;
    const { email, password, displayName, role = "customer", sendInvite } = body;

    if (!email?.trim()) throw new Error("Email is required");

    let newUserId: string;

    if (sendInvite || !password?.trim()) {
      // Send invitation email — user sets their own password
      const { data, error } = await supabaseAdmin.auth.admin.inviteUserByEmail(email.trim(), {
        data: { display_name: displayName?.trim() || null },
      });
      if (error) throw new Error(error.message);
      newUserId = data.user.id;
    } else {
      // Create with a known password, auto-confirm the email
      const { data, error } = await supabaseAdmin.auth.admin.createUser({
        email: email.trim(),
        password: password.trim(),
        email_confirm: true,
        user_metadata: { display_name: displayName?.trim() || null },
      });
      if (error) throw new Error(error.message);
      newUserId = data.user.id;
    }

    // Update profile: set display_name and role
    // The handle_new_user trigger creates the profile row automatically;
    // give it a moment in case the trigger is async, then upsert.
    await new Promise((r) => setTimeout(r, 200));
    const profilePatch: Record<string, string | null> = { role };
    if (displayName?.trim()) profilePatch.display_name = displayName.trim();

    const { error: profileError } = await supabaseAdmin
      .from("profiles")
      .update(profilePatch)
      .eq("id", newUserId);
    if (profileError) {
      // Non-fatal — user exists, just couldn't set role/name right away
      console.warn("profile update warning:", profileError.message);
    }

    return new Response(JSON.stringify({ ok: true, userId: newUserId }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal error";
    const status = ["Unauthorized", "Forbidden"].includes(message) ? 403 : 400;
    return new Response(JSON.stringify({ error: message }), {
      status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
