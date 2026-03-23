export function cn(...classes: (string | undefined | null | false)[]) {
  return classes.filter(Boolean).join(" ");
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatRelativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const hours = Math.floor(diff / 3600000);
  if (hours < 1) return "< 1h ago";
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function statusColor(status: string): string {
  switch (status) {
    case "HEALTHY":
    case "STABLE":
    case "ACTIVE":
    case "APPROVED":
      return "text-[#006b1b] bg-[#006b1b]/10";
    case "WARNING":
    case "BETA":
    case "PENDING":
    case "IN_REVIEW":
      return "text-amber-700 bg-amber-100";
    case "DOWN":
    case "DEPRECATED":
    case "REJECTED":
      return "text-[#ba1a1a] bg-[#ba1a1a]/10";
    case "URGENT_REVIEW":
      return "text-[#b5005b] bg-[#b5005b]/10";
    default:
      return "text-[#5b3f46] bg-[#f9dbe1]";
  }
}

export function priorityColor(priority: string): string {
  switch (priority) {
    case "HIGH":
      return "bg-[#e20074]";
    case "MEDIUM":
      return "bg-amber-400";
    case "LOW":
      return "bg-[#006b1b]";
    default:
      return "bg-stone-400";
  }
}

export function methodColor(method: string): string {
  switch (method) {
    case "GET":
      return "bg-[#006b1b]/10 text-[#006b1b]";
    case "POST":
      return "bg-[#b5005b]/10 text-[#b5005b]";
    case "PUT":
      return "bg-amber-100 text-amber-700";
    case "PATCH":
      return "bg-blue-100 text-blue-700";
    case "DELETE":
      return "bg-[#ba1a1a]/10 text-[#ba1a1a]";
    default:
      return "bg-[#f9dbe1] text-[#5b3f46]";
  }
}
