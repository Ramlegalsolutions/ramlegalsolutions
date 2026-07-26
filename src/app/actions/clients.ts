"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient as createSupabaseClient } from "@/lib/supabase/server";

function fieldOrNull(formData: FormData, key: string) {
  const value = formData.get(key);
  if (value === null) return null;
  const str = String(value).trim();
  return str.length ? str : null;
}

export async function createClientRecord(formData: FormData) {
  const supabase = await createSupabaseClient();

  const { data, error } = await supabase
    .from("clients")
    .insert({
      name: String(formData.get("name") ?? "").trim(),
      phone: fieldOrNull(formData, "phone"),
      email: fieldOrNull(formData, "email"),
      address: fieldOrNull(formData, "address"),
      referral_source: fieldOrNull(formData, "referral_source"),
      notes: fieldOrNull(formData, "notes"),
    })
    .select("id")
    .single();

  if (error) throw new Error(error.message);

  revalidatePath("/clients");
  redirect(`/clients/${data.id}`);
}

export async function updateClientRecord(id: string, formData: FormData) {
  const supabase = await createSupabaseClient();

  const { error } = await supabase
    .from("clients")
    .update({
      name: String(formData.get("name") ?? "").trim(),
      phone: fieldOrNull(formData, "phone"),
      email: fieldOrNull(formData, "email"),
      address: fieldOrNull(formData, "address"),
      referral_source: fieldOrNull(formData, "referral_source"),
      notes: fieldOrNull(formData, "notes"),
    })
    .eq("id", id);

  if (error) throw new Error(error.message);

  revalidatePath("/clients");
  revalidatePath(`/clients/${id}`);
  redirect(`/clients/${id}`);
}

export async function deleteClientRecord(id: string) {
  const supabase = await createSupabaseClient();
  const { error } = await supabase.from("clients").delete().eq("id", id);

  if (error) {
    redirect(
      `/clients/${id}?error=${encodeURIComponent(
        "Cannot delete a client that still has matters. Remove or reassign their matters first."
      )}`
    );
  }

  revalidatePath("/clients");
  redirect("/clients");
}
