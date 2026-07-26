export type Client = {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  referral_source: string | null;
  notes: string | null;
  created_at: string;
};

export type MatterStatus = "active" | "pending" | "closed" | "on_hold";
export type MatterType = "private" | "legal_aid" | "pro_bono";

export type Matter = {
  id: string;
  client_id: string | null;
  title: string;
  case_reference: string | null;
  court: string | null;
  matter_type: MatterType | string;
  status: MatterStatus | string;
  next_hearing_date: string | null;
  notes: string | null;
  drive_folder_link: string | null;
  created_at: string;
};

export type MatterWithClient = Matter & {
  clients: Pick<Client, "id" | "name"> | null;
};

export type TaskPriority = "low" | "medium" | "high";

export type Task = {
  id: string;
  matter_id: string | null;
  title: string;
  due_date: string | null;
  is_done: boolean;
  priority: TaskPriority | string;
  created_at: string;
};

export type TaskWithMatter = Task & {
  matters: Pick<Matter, "id" | "title" | "client_id"> | null;
};
