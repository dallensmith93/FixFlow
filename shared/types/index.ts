/** Shared domain types — keep in sync with `backend/app/models/enums.py` and Pydantic schemas. */

export type UserRole = "tenant" | "vendor" | "manager" | "admin";

export type MaintenanceCategory =
  | "plumbing"
  | "hvac"
  | "electrical"
  | "appliance"
  | "lockout"
  | "general_repair";

export type Urgency = "routine" | "soon" | "urgent" | "emergency";

export type RequestStatus =
  | "draft"
  | "submitted"
  | "triaging"
  | "work_order_created"
  | "closed"
  | "cancelled";

export type WorkOrderStatus =
  | "draft"
  | "open"
  | "assigned"
  | "scheduled"
  | "in_progress"
  | "completed"
  | "cancelled";

export interface UserOut {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
}

export interface MaintenanceRequestOut {
  id: string;
  tenant_user_id: string;
  unit_id: string;
  title: string;
  description: string;
  category: MaintenanceCategory;
  urgency: Urgency;
  status: RequestStatus;
  photo_urls: string[] | null;
  ai_confidence: number | null;
  needs_human_review: boolean;
  is_emergency: boolean;
  created_at: string;
  updated_at: string;
}

export interface WorkOrderOut {
  id: string;
  request_id: string;
  vendor_id: string | null;
  status: WorkOrderStatus;
  scheduled_at: string | null;
  summary: string | null;
  created_at: string;
  updated_at: string;
}
