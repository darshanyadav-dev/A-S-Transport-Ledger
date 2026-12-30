"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

function readText(formData: FormData, field: string) {
  const value = formData.get(field);
  return typeof value === "string" ? value.trim() : "";
}

function readNumber(formData: FormData, field: string, minimum: number) {
  const value = Number(readText(formData, field));
  return Number.isFinite(value) && value >= minimum ? value : null;
}

async function getMembership() {
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();

  if (!claimsData?.claims.sub) {
    redirect("/login");
  }

  const { data: membership } = await supabase
    .from("organization_members")
    .select("organization_id, role")
    .limit(1)
    .maybeSingle();

  if (!membership) {
    redirect("/onboarding");
  }

  return { supabase, membership };
}

async function requireManager() {
  const context = await getMembership();
  if (context.membership.role !== "owner" && context.membership.role !== "admin") {
    throw new Error("Only an owner or admin can manage reference data.");
  }
  return context;
}

export async function addVehicle(formData: FormData) {
  const vehicleNumber = readText(formData, "vehicleNumber").toUpperCase();
  if (!vehicleNumber) throw new Error("Enter a vehicle number.");

  const { supabase, membership } = await requireManager();
  const { error } = await supabase.from("vehicles").insert({
    organization_id: membership.organization_id,
    vehicle_number: vehicleNumber,
  });

  if (error) throw new Error("That vehicle could not be saved. It may already exist.");
  refresh();
}

export async function addTransporter(formData: FormData) {
  const name = readText(formData, "transporterName");
  if (!name) throw new Error("Enter a transporter name.");

  const { supabase, membership } = await requireManager();
  const { error } = await supabase.from("transporters").insert({
    organization_id: membership.organization_id,
    name,
  });

  if (error) throw new Error("That transporter could not be saved. It may already exist.");
  refresh();
}

export async function createTrip(formData: FormData) {
  const tripDate = readText(formData, "tripDate");
  const lrNumber = readText(formData, "lrNumber");
  const vehicleId = readText(formData, "vehicleId");
  const transporterId = readText(formData, "transporterId");
  const route = readText(formData, "route");
  const weight = readNumber(formData, "weight", Number.MIN_VALUE);
  const rate = readNumber(formData, "rate", 0);
  const cash = readNumber(formData, "cash", 0);
  const diesel = readNumber(formData, "diesel", 0);
  const tollTax = readNumber(formData, "tollTax", 0);
  const unloadCharge = readNumber(formData, "unloadCharge", 0);

  if (
    !tripDate || !lrNumber || !vehicleId || !transporterId || !route ||
    weight === null || rate === null || cash === null || diesel === null ||
    tollTax === null || unloadCharge === null
  ) {
    throw new Error("Complete the required trip details with valid amounts.");
  }

  const { supabase, membership } = await getMembership();
  const { error } = await supabase.from("trips").insert({
    organization_id: membership.organization_id,
    trip_date: tripDate,
    lr_number: lrNumber,
    vehicle_id: vehicleId,
    transporter_id: transporterId,
    route,
    weight,
    rate,
    cash,
    diesel,
    toll_tax: tollTax,
    unload_charge: unloadCharge,
  });

  if (error) throw new Error("The trip could not be saved. Check the selected vehicle and transporter.");
  refresh();
}

export async function deleteTrip(formData: FormData) {
  const tripId = readText(formData, "tripId");
  if (!tripId) throw new Error("Select a trip to delete.");

  const { supabase, membership } = await getMembership();
  const { error } = await supabase
    .from("trips")
    .delete()
    .eq("id", tripId)
    .eq("organization_id", membership.organization_id);

  if (error) throw new Error("The trip could not be deleted. It may be included in a payment statement.");
  refresh();
}

export async function createPaymentStatement(formData: FormData) {
  const paymentDate = readText(formData, "paymentDate");
  const paymentReference = readText(formData, "paymentReference");
  const note = readText(formData, "note");
  const tripIds = formData.getAll("tripIds").filter((value): value is string => typeof value === "string");

  if (!paymentDate) throw new Error("Choose a payment date.");
  if (tripIds.length === 0) throw new Error("Select at least one unassigned trip.");
  if (new Set(tripIds).size !== tripIds.length) throw new Error("A trip was selected more than once.");

  const { supabase } = await requireManager();
  const { error } = await supabase.rpc("create_payment_statement", {
    statement_payment_date: paymentDate,
    statement_payment_reference: paymentReference,
    statement_note: note,
    trip_ids: tripIds,
  });

  if (error) throw new Error("The payment statement could not be created. Check that the selected trips are still available.");
  refresh();
}
