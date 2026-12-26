import { createClient } from "@/lib/supabase/server";
import { NextRequest } from "next/server";
import { requireAuth, checkRateLimit, log, secureJson } from "@/lib/utils/api-security";
import { INQUIRY_STATUSES, getSourceCodesMatching } from "@/lib/utils/inquiries";

const SEARCH_COLUMNS = ["name", "phone", "vehicle", "service", "details", "utm_source", "source_page"];

export async function GET(request: NextRequest) {
  const limited = checkRateLimit(request);
  if (limited) return limited;

  const { error: authError } = await requireAuth(request);
  if (authError) return authError;

  const { searchParams } = new URL(request.url);
  const page = Math.max(1, parseInt(searchParams.get("page") || "1") || 1);
  const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "20") || 20));
  const search = (searchParams.get("search") || "").trim().slice(0, 100);
  const status = searchParams.get("status") || "";
  const offset = (page - 1) * limit;

  if (status && !(INQUIRY_STATUSES as string[]).includes(status)) {
    return secureJson({ error: "Invalid status" }, 422);
  }

  const supabase = createClient();
  let query = supabase.from("inquiries").select("*", { count: "exact" });

  if (status) query = query.eq("status", status);

  if (search) {
    // Values are quoted so commas and brackets are literal. Characters special to the
    // quoting or to LIKE become "_", which matches any single character.
    const term = search.replace(/[\\"%*]/g, "_");
    query = query.or(
      [
        ...SEARCH_COLUMNS.map((col) => `${col}.ilike."%${term}%"`),
        ...getSourceCodesMatching(search).map((code) => `utm_source.ilike.${code}`),
      ].join(",")
    );
  }

  const { data, error, count } = await query
    .order("created_at", { ascending: false, nullsFirst: false })
    .order("id")
    .range(offset, offset + limit - 1);

  if (error) {
    log("ERROR", "Failed to fetch inquiries", request, { error: error.message });
    return secureJson({ error: "Failed to fetch inquiries" }, 400);
  }

  const total = count || 0;
  return secureJson({
    data,
    pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) },
  });
}
