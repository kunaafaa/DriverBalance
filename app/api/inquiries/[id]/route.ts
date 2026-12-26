import { createClient } from "@/lib/supabase/server";
import { NextRequest } from "next/server";
import { requireAuth, checkRateLimit, log, secureJson } from "@/lib/utils/api-security";
import { inquiryUpdateSchema } from "@/lib/utils/validation";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const limited = checkRateLimit(request);
  if (limited) return limited;

  const { error: authError } = await requireAuth(request);
  if (authError) return authError;

  const { id } = await params;
  const supabase = createClient();
  const { data, error } = await supabase.from("inquiries").select("*").eq("id", id).single();

  if (error) {
    log("WARN", `Inquiry not found: ${id}`, request, { error: error.message });
    return secureJson({ error: "Inquiry not found" }, 404);
  }

  return secureJson(data);
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const limited = checkRateLimit(request, "write");
  if (limited) return limited;

  const { error: authError } = await requireAuth(request);
  if (authError) return authError;

  const { id } = await params;
  const rawBody = await request.json().catch(() => null);

  // The schema drops unknown keys, so only status and notes can be written
  const parsed = inquiryUpdateSchema.safeParse(rawBody);
  if (!parsed.success) {
    return secureJson({ error: parsed.error.issues[0]?.message || "Invalid data" }, 422);
  }

  const supabase = createClient();
  const { data, error } = await supabase
    .from("inquiries")
    .update(parsed.data)
    .eq("id", id)
    .select();

  if (error) {
    log("ERROR", `Failed to update inquiry: ${id}`, request, { error: error.message });
    return secureJson({ error: "Failed to update inquiry" }, 400);
  }

  if (!data || data.length === 0) {
    return secureJson({ error: "Inquiry not found" }, 404);
  }

  log("INFO", `Inquiry updated: ${id}`, request);
  return secureJson(data[0]);
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const limited = checkRateLimit(request, "write");
  if (limited) return limited;

  const { error: authError } = await requireAuth(request);
  if (authError) return authError;

  const { id } = await params;
  if (!id) return secureJson({ error: "Missing ID" }, 400);

  const supabase = createClient();
  const { data, error } = await supabase.from("inquiries").delete().eq("id", id).select("id");

  if (error) {
    log("ERROR", `Failed to delete inquiry: ${id}`, request, { error: error.message });
    return secureJson({ error: "Failed to delete inquiry" }, 400);
  }

  if (!data || data.length === 0) {
    return secureJson({ error: "Inquiry not found" }, 404);
  }

  log("INFO", `Inquiry deleted: ${id}`, request);
  return secureJson({ success: true });
}
