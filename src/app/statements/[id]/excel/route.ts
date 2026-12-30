import { NextRequest, NextResponse } from "next/server";
import * as XLSX from "xlsx";

import { createClient } from "@/lib/supabase/server";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: RouteContext) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  if (!claimsData?.claims.sub) {
    return NextResponse.json({ error: "Sign in to export this statement." }, { status: 401 });
  }

  const { data: membership } = await supabase
    .from("organization_members")
    .select("organization_id, organizations(name)")
    .limit(1)
    .maybeSingle();

  if (!membership) return NextResponse.json({ error: "Organization membership required." }, { status: 403 });

  const { data: statement, error } = await supabase
    .from("payment_statements")
    .select("id, payment_date, payment_reference, note, trips(lr_number, trip_date, route, weight, rate, amount, cash, diesel, toll_tax, unload_charge, balance, vehicles(vehicle_number), transporters(name))")
    .eq("id", id)
    .eq("organization_id", membership.organization_id)
    .maybeSingle();

  if (error || !statement) return NextResponse.json({ error: "Statement not found." }, { status: 404 });

  const tripRows = (statement.trips ?? []).map((trip) => ({
    "LR Number": trip.lr_number,
    Date: trip.trip_date,
    Vehicle: trip.vehicles[0]?.vehicle_number ?? "",
    Transporter: trip.transporters[0]?.name ?? "",
    Route: trip.route,
    "Weight (MT)": Number(trip.weight),
    "Rate per MT": Number(trip.rate),
    "Freight Amount": Number(trip.amount),
    Cash: Number(trip.cash),
    Diesel: Number(trip.diesel),
    "Toll Tax": Number(trip.toll_tax),
    "Unload Charge": Number(trip.unload_charge),
    Balance: Number(trip.balance),
  }));

  const workbook = XLSX.utils.book_new();
  const details = [
    ["A&S Transport — Payment Statement"],
    ["Business", membership.organizations[0]?.name ?? "A&S Transport"],
    ["Payment Date", statement.payment_date],
    ["Reference", statement.payment_reference ?? ""],
    ["Note", statement.note ?? ""],
    [],
    ["Trip Details"],
  ];
  const sheet = XLSX.utils.aoa_to_sheet(details);
  XLSX.utils.sheet_add_json(sheet, tripRows, { origin: "A8" });
  const headerRow = 7;
  const totalRow = headerRow + tripRows.length + 1;
  XLSX.utils.sheet_add_aoa(sheet, [["TOTAL", ...Array(11).fill(""), { t: "n", v: tripRows.reduce((sum, trip) => sum + trip.Balance, 0) }]], { origin: `A${totalRow + 1}` });
  sheet["!cols"] = [
    { wch: 16 }, { wch: 14 }, { wch: 16 }, { wch: 24 }, { wch: 28 },
    { wch: 13 }, { wch: 14 }, { wch: 16 }, { wch: 14 }, { wch: 14 },
    { wch: 14 }, { wch: 16 }, { wch: 16 },
  ];
  sheet["!autofilter"] = { ref: `A8:M${headerRow + tripRows.length + 1}` };
  XLSX.utils.book_append_sheet(workbook, sheet, "Payment Statement");

  const bytes = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
  const reference = (statement.payment_reference || statement.payment_date).replace(/[^a-zA-Z0-9-_]+/g, "-");
  return new NextResponse(bytes, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="payment-statement-${reference}.xlsx"`,
      "Cache-Control": "private, no-store",
    },
  });
}
