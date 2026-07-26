import type { Matter } from "@/types";

export function MatterForm({
  action,
  matter,
  clients,
  defaultClientId,
  submitLabel = "Save Matter",
}: {
  action: (formData: FormData) => void;
  matter?: Matter;
  clients: { id: string; name: string }[];
  defaultClientId?: string;
  submitLabel?: string;
}) {
  const inputClass =
    "mt-1 w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-neutral-500 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100";
  const labelClass =
    "block text-sm font-medium text-neutral-700 dark:text-neutral-300";

  return (
    <form action={action} className="space-y-4">
      <div>
        <label htmlFor="title" className={labelClass}>
          Matter title *
        </label>
        <input
          id="title"
          name="title"
          required
          defaultValue={matter?.title}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="client_id" className={labelClass}>
          Client *
        </label>
        <select
          id="client_id"
          name="client_id"
          required
          defaultValue={matter ? String(matter.client_id ?? "") : (defaultClientId ?? "")}
          className={inputClass}
        >
          <option value="" disabled>
            Select a client…
          </option>
          {clients.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="case_reference" className={labelClass}>
            Case reference
          </label>
          <input
            id="case_reference"
            name="case_reference"
            defaultValue={matter?.case_reference ?? ""}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="court" className={labelClass}>
            Court
          </label>
          <input
            id="court"
            name="court"
            defaultValue={matter?.court ?? ""}
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="matter_type" className={labelClass}>
            Matter type
          </label>
          <select
            id="matter_type"
            name="matter_type"
            defaultValue={matter?.matter_type ?? "private"}
            className={inputClass}
          >
            <option value="private">Private</option>
            <option value="legal_aid">Legal Aid</option>
            <option value="pro_bono">Pro Bono</option>
          </select>
        </div>
        <div>
          <label htmlFor="status" className={labelClass}>
            Status
          </label>
          <select
            id="status"
            name="status"
            defaultValue={matter?.status ?? "active"}
            className={inputClass}
          >
            <option value="active">Active</option>
            <option value="pending">Pending</option>
            <option value="on_hold">On Hold</option>
            <option value="closed">Closed</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="next_hearing_date" className={labelClass}>
          Next hearing date
        </label>
        <input
          id="next_hearing_date"
          name="next_hearing_date"
          type="date"
          defaultValue={matter?.next_hearing_date ?? ""}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="drive_folder_link" className={labelClass}>
          Drive folder link
        </label>
        <input
          id="drive_folder_link"
          name="drive_folder_link"
          type="url"
          placeholder="https://drive.google.com/..."
          defaultValue={matter?.drive_folder_link ?? ""}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="notes" className={labelClass}>
          Notes
        </label>
        <textarea
          id="notes"
          name="notes"
          rows={4}
          defaultValue={matter?.notes ?? ""}
          className={inputClass}
        />
      </div>

      <button
        type="submit"
        className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-700 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-300"
      >
        {submitLabel}
      </button>
    </form>
  );
}
