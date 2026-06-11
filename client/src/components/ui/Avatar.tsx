import { cn } from "../../lib/utils";

type AvatarProps = {
  name: string;
  className?: string;
};

const Avatar = ({ name, className }: AvatarProps) => {
  const initials = name
    .split(" ")
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  return (
    <div
      className={cn(
        "grid h-10 w-10 place-items-center rounded-2xl bg-violet-500 text-sm font-semibold text-white shadow-sm shadow-violet-500/20",
        className,
      )}
    >
      {initials || "TF"}
    </div>
  );
};

export { Avatar };
