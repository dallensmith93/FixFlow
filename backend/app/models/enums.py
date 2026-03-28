import enum


class UserRole(str, enum.Enum):
    TENANT = "tenant"
    VENDOR = "vendor"
    MANAGER = "manager"
    ADMIN = "admin"


class MaintenanceCategory(str, enum.Enum):
    PLUMBING = "plumbing"
    HVAC = "hvac"
    ELECTRICAL = "electrical"
    APPLIANCE = "appliance"
    LOCKOUT = "lockout"
    GENERAL_REPAIR = "general_repair"


class Urgency(str, enum.Enum):
    ROUTINE = "routine"
    SOON = "soon"
    URGENT = "urgent"
    EMERGENCY = "emergency"


class RequestStatus(str, enum.Enum):
    DRAFT = "draft"
    SUBMITTED = "submitted"
    TRIAGING = "triaging"
    WORK_ORDER_CREATED = "work_order_created"
    CLOSED = "closed"
    CANCELLED = "cancelled"


class WorkOrderStatus(str, enum.Enum):
    DRAFT = "draft"
    OPEN = "open"
    ASSIGNED = "assigned"
    SCHEDULED = "scheduled"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


class NotificationChannel(str, enum.Enum):
    EMAIL = "email"
    SMS = "sms"


class NotificationStatus(str, enum.Enum):
    PENDING = "pending"
    SENT = "sent"
    FAILED = "failed"
