"use client";

import { getInitials, getAvatarColor } from "@/lib/utils";

interface AvatarProps {
  name: string;
  avatar?: string | null;
  status?: string;
  size?: "sm" | "md" | "lg";
}

const sizeClasses = {
  sm: "w-6 h-6 text-[10px]",
  md: "w-9 h-9 text-xs",
  lg: "w-12 h-12 text-sm",
};

const dotSizes = {
  sm: "w-2 h-2 -bottom-0 -right-0",
  md: "w-2.5 h-2.5 -bottom-0.5 -right-0.5",
  lg: "w-3 h-3 -bottom-0.5 -right-0.5",
};

export default function Avatar({ name, avatar, status, size = "md" }: AvatarProps) {
  const statusColors: Record<string, string> = {
    online: "bg-slack-green",
    away: "bg-slack-yellow",
    dnd: "bg-slack-red",
    offline: "bg-gray-500",
  };

  return (
    <div className="relative inline-flex shrink-0">
      {avatar ? (
        <img
          src={avatar}
          alt={name}
          className={`${sizeClasses[size]} rounded-lg object-cover`}
        />
      ) : (
        <div
          className={`${sizeClasses[size]} ${getAvatarColor(name)} rounded-lg flex items-center justify-center font-bold text-white`}
        >
          {getInitials(name)}
        </div>
      )}
      {status && (
        <div
          className={`absolute ${dotSizes[size]} ${statusColors[status] || statusColors.offline} rounded-full border-2 border-slack-bg`}
        />
      )}
    </div>
  );
}
