import { Badge } from "@/components/ui/badge";

const map: Record<string, "success" | "warning" | "destructive" | "info" | "muted" | "default"> = {
  APPROVED: "success",
  CONFIRMED: "success",
  PAID: "success",
  COMPLETED: "success",
  ACTIVE: "success",
  PENDING: "warning",
  UNPAID: "warning",
  ONGOING: "info",
  PUBLISHED: "info",
  DRAFT: "muted",
  CANCELLED: "destructive",
  REJECTED: "destructive",
  FAILED: "destructive",
  REFUNDED: "info",
  BLOCKED: "destructive",
};

export function StatusBadge({ status }: { status: string }) {
  return <Badge variant={map[status] ?? "default"}>{status}</Badge>;
}
