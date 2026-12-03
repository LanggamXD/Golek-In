import Image from "next/image";

interface UserAvatarProps {
  avatarUrl: string | null;
  fullName: string;
  sizeClassName?: string;
  sizes?: string;
}

export function UserAvatar({
  avatarUrl,
  fullName,
  sizeClassName = "w-11 h-11",
  sizes = "44px",
}: UserAvatarProps) {
  const initial = fullName.trim().charAt(0).toUpperCase() || "G";

  return (
    <div
      className={`${sizeClassName} relative rounded-full overflow-hidden border border-outline bg-primary-soft shrink-0 flex items-center justify-center`}
    >
      {avatarUrl ? (
        <Image
          src={avatarUrl}
          alt={`Foto profil ${fullName}`}
          fill
          sizes={sizes}
          className="object-cover"
        />
      ) : (
        <span className="font-display text-sm font-bold text-on-primary-soft">
          {initial}
        </span>
      )}
    </div>
  );
}
