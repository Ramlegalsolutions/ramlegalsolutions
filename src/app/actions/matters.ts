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

// NOTE: ids in this project are Postgres `uuid` values (Supabase's default
// primary key type), not integers — so client_id must be passed through as a
// plain string. Do NOT wrap it in Number()/parseInt(); that silently turns a
// UUID into NaN, which then serializes to JSON null and gets rejected by the
// not-null constraint on matters.client_id.
function matterPayload(formData: FormData, clientId?: string | null) {
  const clientIdRaw = fieldOrNull(formData, "client_id");
  return {
    title: String(formData.get("title") ?? "").trim(),
    client_id: clientIdRaw ?? clientId ?? null,
    case_reference: fieldOrNull(formData, "case_reference"),
    court: fieldOrNull(formData, "court"),
    matter_type: String(formData.get("matter_type") ?? "private"),
    status: String(formData.get("status") ?? "active"),
    next_hearing_date: fieldOrNull(formData, "next_hearing_date"),
    notes: fieldOrNull(formData, "notes"),
    drive_folder_link: fieldOrNull(formData, "drive_folder_link"),
  };
}

export async function createMatterRecord(
  clientId: string | null,
  formData: FormData
) {
  const payload = matterPayload(formData, clientId);

  if (!payload.client_id) {
    redirect(
      `/matters/new?client_id=${encodeURIComponent(
        clientId ?? ""
      )}&error=${encodeURIComponent("Please select a client for this matter.")}`
    );
  }

  const supabase = await createSupabaseClient();

  const { data, error } = await supabase
    .from("matters")
    .insert(payload)
    .select("id")
    .single();

  if (error) throw new Error(error.message);

  revalidatePath("/matters");
  revalidatePath("/");
  redirect(`/matters/${data.id}`);
}

export async function updateMatterRecord(id: string, formData: FormData) {
  const payload = matterPayload(formData);

  if (!payload.client_id) {
    redirect(
      `/matters/${id}/edit?error=${encodeURIComponent(
        "Please select a client for this matter."
      )}`
    );
  }

  const supabase = await createSupabaseClient();

  const { error } = await supabase
    .from("matters")
    .update(payload)
    .eq("id", id);

  if (error) throw new Error(error.message);

  revalidatePath("/matters");
  revalidatePath(`/matters/${id}`);
  revalidatePath("/");
  redirect(`/matters/${id}`);
}

export async function deleteMatterRecord(id: string) {
  const supabase = await createSupabaseClient();
  const { error } = await supabase.from("matters").delete().eq("id", id);

  if (error) {
    redirect(
      `/matters/${id}?error=${encodeURIComponent(
        "Cannot delete a matter that still has tasks. Remove its tasks first."
      )}`
    );
  }

  revalidatePath("/matters");
  revalidatePath("/");
  redirect("/matters");
}
