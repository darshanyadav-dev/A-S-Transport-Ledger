"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

function withMessage(path: string, message: string) {
  return `${path}?message=${encodeURIComponent(message)}`;
}

function readField(formData: FormData, field: string) {
  const value = formData.get(field);
  return typeof value === "string" ? value.trim() : "";
}

export async function signIn(formData: FormData) {
  const email = readField(formData, "email").toLowerCase();
  const password = readField(formData, "password");

  if (!email || !password) {
    redirect(withMessage("/login", "Enter your email address and password."));
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    redirect(withMessage("/login", "We could not sign you in with those details."));
  }

  redirect("/");
}

export async function signUp(formData: FormData) {
  const fullName = readField(formData, "fullName");
  const email = readField(formData, "email").toLowerCase();
  const password = readField(formData, "password");

  if (fullName.length < 2) {
    redirect(withMessage("/signup", "Enter a name with at least two characters."));
  }

  if (!email.includes("@")) {
    redirect(withMessage("/signup", "Enter a valid email address."));
  }

  if (password.length < 12) {
    redirect(withMessage("/signup", "Use a password with at least 12 characters."));
  }

  const origin = (await headers()).get("origin") ?? "http://localhost:3000";
  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName },
      emailRedirectTo: `${origin}/auth/confirm`,
    },
  });

  if (error) {
    redirect(withMessage("/signup", "We could not create that account. Try another email address."));
  }

  redirect(
    withMessage(
      "/login",
      "Check your email and confirm your account before signing in.",
    ),
  );
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function createOrganization(formData: FormData) {
  const name = readField(formData, "organizationName");

  if (name.length < 2) {
    redirect(withMessage("/onboarding", "Enter a business name with at least two characters."));
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("create_organization", {
    organization_name: name,
  });

  if (error) {
    redirect(
      withMessage(
        "/onboarding",
        "We could not create your business. Please try again.",
      ),
    );
  }

  redirect("/");
}
