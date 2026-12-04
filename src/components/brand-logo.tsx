import { t } from "@/lib/i18n";

type BrandLogoProps = {
  className?: string;
  variant: "horizontal" | "icon" | "responsive";
};

// The mask uses the approved complete word image, not a local font or a
// reconstruction. Its alpha channel preserves the original shapes and spacing.
export function BrandLogo({ className, variant }: BrandLogoProps) {
  return (
    <span
      aria-label={t.app.name}
      className={`brand-logo brand-logo-${variant} ${className ?? "w-full"}`}
      role="img"
    />
  );
}
