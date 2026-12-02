import { cn } from "@/lib/utils";

const PHOTOS_BY_LICENSE: Record<string, string> = {
  "BMDC-DEMO-001": "/doctors/doctor1.jpg",
  "BMDC-DEMO-002": "/doctors/doctor2.jpg",
  "BMDC-DEMO-003": "/doctors/doctor3.jpg",
  "BMDC-DEMO-004": "/doctors/doctor4.jpg",
  "BMDC-DEMO-005": "/doctors/doctor5.jpg",
  "BMDC-DEMO-006": "/doctors/doctor6.jpg",
};

const PHOTOS_BY_EMAIL: Record<string, string> = {
  "doctor1@phhealthcare.com": "/doctors/doctor1.jpg",
  "doctor2@phhealthcare.com": "/doctors/doctor2.jpg",
  "doctor3@phhealthcare.com": "/doctors/doctor3.jpg",
  "doctor4@phhealthcare.com": "/doctors/doctor4.jpg",
  "doctor5@phhealthcare.com": "/doctors/doctor5.jpg",
  "doctor6@phhealthcare.com": "/doctors/doctor6.jpg",
};

export function getDoctorPhoto({
  licenseNumber,
  email,
}: {
  licenseNumber?: string | null;
  email?: string | null;
}) {
  if (licenseNumber && PHOTOS_BY_LICENSE[licenseNumber]) {
    return PHOTOS_BY_LICENSE[licenseNumber];
  }
  if (email && PHOTOS_BY_EMAIL[email]) {
    return PHOTOS_BY_EMAIL[email];
  }
  return null;
}

export function DoctorAvatar({
  name,
  licenseNumber,
  email,
  className,
}: {
  name: string;
  licenseNumber?: string | null;
  email?: string | null;
  className?: string;
}) {
  const photo = getDoctorPhoto({ licenseNumber, email });

  if (photo) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={photo}
        alt={`${name} portrait`}
        loading="lazy"
        className={cn(
          "shrink-0 rounded-full bg-muted object-cover ring-2 ring-background",
          className,
        )}
      />
    );
  }

  const initials = name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <span
      role="img"
      aria-label={`${name} avatar`}
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full bg-gradient-brand text-xs font-extrabold text-white",
        className,
      )}
    >
      {initials || "DR"}
    </span>
  );
}
