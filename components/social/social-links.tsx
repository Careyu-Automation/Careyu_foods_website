import { socialProfiles, type SocialId } from "@/lib/social";

function SocialIcon({ id }: { id: SocialId }) {
  if (id === "instagram") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path fill="currentColor" fillRule="evenodd" d="M12 2.16c3.2 0 3.58.02 4.85.07 3.25.15 4.77 1.69 4.92 4.92.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.15 3.23-1.67 4.77-4.92 4.92-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-3.25-.15-4.77-1.69-4.92-4.92-.06-1.27-.07-1.65-.07-4.85s.01-3.58.07-4.85c.15-3.23 1.67-4.77 4.92-4.92 1.27-.05 1.65-.07 4.85-.07zM12 0C8.74 0 8.33.01 7.05.07 2.7.27.27 2.69.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.2 4.36 2.62 6.78 6.98 6.98C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c4.36-.2 6.78-2.62 6.98-6.98.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95C23.73 2.69 21.31.27 16.95.07 15.67.01 15.26 0 12 0zm0 5.84a6.16 6.16 0 1 0 .001 12.32A6.16 6.16 0 0 0 12 5.84zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.41-11.85a1.44 1.44 0 1 0 0 2.88 1.44 1.44 0 0 0 0-2.88z" />
      </svg>
    );
  }
  if (id === "linkedin") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path fill="currentColor" d="M20.45 20.45h-3.55v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45z" />
      </svg>
    );
  }
  if (id === "youtube") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path fill="currentColor" fillRule="evenodd" d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3.02 3.02 0 0 0 2.12 2.14c1.88.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.81zM9.55 15.57V8.43L15.82 12l-6.27 3.57z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export function SocialLinks({ variant }: { variant: "nav" | "footer" | "store" }) {
  const store = variant === "store";
  return (
    <div className={store ? "flex items-center gap-2" : `social-links is-${variant}`} role="group" aria-label="Follow Careyu Foods">
      {socialProfiles.map((profile) => {
        const label = profile.href
          ? `Careyu Foods on ${profile.name}`
          : `${profile.name}, profile link not published yet`;
        const brandHover = {
          instagram: "hover:text-[#E1306C]",
          linkedin: "hover:text-[#0A66C2]",
          youtube: "hover:text-[#FF0000]",
          x: "hover:text-white",
        }[profile.id];
        const className = store
          ? `social-link grid h-9 w-9 place-items-center rounded-full text-brand-cream/80 transition duration-200 motion-safe:hover:scale-110 [&_svg]:h-4 [&_svg]:w-4 ${brandHover}`
          : "social-link";
        const icon = <SocialIcon id={profile.id} />;
        if (!profile.href) {
          return (
            <span key={profile.id} className={className} data-brand={profile.id} data-name={profile.name} role="img" aria-label={label}>
              {icon}
            </span>
          );
        }
        return (
          <a
            key={profile.id}
            className={className}
            data-brand={profile.id}
            href={profile.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            data-name={profile.name}
          >
            {icon}
          </a>
        );
      })}
    </div>
  );
}
