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

export async function createTaskRecord(formData: FormData) {
  const supabase = await createSupabaseClient();
  const matterIdRaw = fieldOrNull(formData, "matter_id");
  const redirectTo = fieldOrNull(formData, "redirect_to");

  // matter_id is a Postgres uuid, not an integer — keep it as the raw string.
  // (Number()/parseInt() would turn a UUID into NaN -> null and silently
  // orphan the task from its matter.)
  const { error } = await supabase.from("tasks").insert({
    title: String(formData.get("title") ?? "").trim(),
    matter_id: matterIdRaw,
    due_date: fieldOrNull(formData, "due_date"),
    priority: String(formData.get("priority") ?? "medium"),
  });

  if (error) throw new Error(error.message);

  revalidatePath("/tasks");
  revalidatePath("/");
  if (matterIdRaw) revalidatePath(`/matters/${matterIdRaw}`);
  redirect(redirectTo ?? "/tasks");
}

export async function toggleTaskRecord(
  id: string,
  isDone: boolean,
  redirectTo?: string
) {
  const supabase = await createSupabaseClient();
  const { error } = await supabase
    .from("tasks")
    .update({ is_done: isDone })
    .eq("id", id);

  if (error) throw new Error(error.message);

  revalidatePath("/tasks");
  revalidatePath("/");
  if (redirectTo) revalidatePath(redirectTo);
}

export async function deleteTaskRecord(id: string, redirectTo?: string) {
  const supabase = await createSupabaseClient();
  const { error } = await supabase.from("tasks").delete().eq("id", id);
  if (error) throw new Error(error.message);

  revalidatePath("/tasks");
  revalidatePath("/");
  if (redirectTo) redirect(redirectTo);
}
