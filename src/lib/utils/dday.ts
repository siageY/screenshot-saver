export interface DDayInfo {
  label: string;
  daysLeft: number;
  urgency: "expired" | "urgent" | "soon" | "normal";
}

export function calculateDDay(expiryDate?: string): DDayInfo | null {
  if (!expiryDate || !/^\d{4}-\d{2}-\d{2}$/.test(expiryDate.trim())) {
    return null;
  }

  const [year, month, day] = expiryDate.split("-").map(Number);
  const target = new Date(year, month - 1, day);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const diffMs = target.getTime() - today.getTime();
  const daysLeft = Math.round(diffMs / (1000 * 60 * 60 * 24));

  if (daysLeft < 0) {
    return {
      label: `만료 (${Math.abs(daysLeft)}일 지남)`,
      daysLeft,
      urgency: "expired",
    };
  }
  if (daysLeft === 0) {
    return { label: "D-DAY", daysLeft: 0, urgency: "urgent" };
  }
  if (daysLeft <= 7) {
    return { label: `D-${daysLeft}`, daysLeft, urgency: "urgent" };
  }
  if (daysLeft <= 30) {
    return { label: `D-${daysLeft}`, daysLeft, urgency: "soon" };
  }
  return { label: `D-${daysLeft}`, daysLeft, urgency: "normal" };
}
