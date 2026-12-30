import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function getDashboardContext(
  existingClient?: Awaited<ReturnType<typeof createClient>>,
  alreadyAuthenticated = false,
) {
  const supabase = existingClient ?? await createClient();
  if (!alreadyAuthenticated) {
    const { data: claimsData } = await supabase.auth.getClaims();
    if (!claimsData?.claims.sub) redirect("/login");
  }
  const { data: membership } = await supabase
    .from("organization_members")
    .select("organization_id, role, organizations(name)")
    .limit(1)
    .maybeSingle();
  if (!membership) redirect("/onboarding");
  return {
    supabase,
    membership,
    organizationName: membership.organizations[0]?.name ?? "TRANSPORT LEDGER",
    organizationId: membership.organization_id,
    isManager: membership.role === "owner" || membership.role === "admin",
  };
}

export function formatMoney(value: number | string | null) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value ?? 0));
}
