import React from "react";
import { Pencil, Trash2 } from "lucide-react";
import "./guests.css";

export type Guest = {
  id: string;
  name: string;
  attendance?: string | null;
  createdAt?: Date | null;
};

type Props = {
  guest: Guest;
  onEdit?: (guest: Guest) => void;
  onDelete?: (guest: Guest) => void;
};

function attendanceBadge(att?: string | null) {
  const val = (att || "").toLowerCase();
  if (val === "yes" || val === "y" || val === "приду" || val === "да")
    return { label: "Придут", className: "badge success" };
  if (val === "no" || val === "n" || val === "не приду" || val === "нет")
    return { label: "Не придут", className: "badge danger" };
  return { label: "Неизвестно", className: "badge warning" };
}

function formatDate(d?: Date | null) {
  if (!d) return "—";
  try {
    return d.toLocaleString(undefined, {
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      day: "2-digit",
      month: "short",
    });
  } catch {
    return "—";
  }
}

export const GuestCard: React.FC<Props> = ({ guest, onEdit, onDelete }) => {
  const badge = attendanceBadge(guest.attendance);
  const barClass = badge.className.includes("success")
    ? "guest-card__bar success"
    : badge.className.includes("danger")
    ? "guest-card__bar danger"
    : "guest-card__bar";
  return (
    <div
      className="guest-card"
      role="listitem"
      aria-label={`Гость ${guest.name}`}
    >
      <div className={barClass} />
      <div className="guest-card__body">
        <div className="guest-card__header">
          <div className="text-left">
            <span className="guest-card__name !text-left">{guest.name}</span>
            <div
              className={`badge !text-left ${badge.className.split(" ").pop()}`}
            >
              {badge.label}
            </div>
          </div>
          <div className="!text-right">
            <div className="guest-card__meta">
              Создано: {formatDate(guest.createdAt)}
            </div>

            <div className="flex gap-2 items-center justify-end">
              <button
                className="!p-2"
                aria-label="Редактировать"
                onClick={() => onEdit?.(guest)}
              >
                <Pencil className="!text-white size-4" />
              </button>
              <button
                className="!p-2"
                aria-label="Удалить"
                onClick={() => onDelete?.(guest)}
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GuestCard;
