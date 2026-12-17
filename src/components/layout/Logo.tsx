/**
 * Web-sized copy of the master logo, preserving its aspect ratio.
 * Sized via the `className` prop (height controls the layout; width is auto).
 */
interface LogoProps {
  className?: string;
  /** Forces a lighter rendering on dark surfaces (footer). Defaults to false. */
  inverse?: boolean;
  /** Accessible name. Defaults to "Montana". */
  alt?: string;
  /** When `true`, marks the image as decorative (use when wrapped in a labeled link). */
  decorative?: boolean;
}

export function Logo({ className, inverse, alt = 'Montana', decorative }: LogoProps) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/images/logo/montana-logo.webp"
      alt={decorative ? '' : alt}
      width={384}
      height={196}
      className={className}
      decoding="async"
      fetchPriority="high"
      style={
        inverse
          ? {
              // On dark backgrounds, the red+green logo can lose contrast.
              // Wrapping the logo in a tight white pill restores legibility
              // without distorting the brand mark itself.
              background: 'rgba(255, 255, 255, 0.92)',
              padding: '0.5rem 0.75rem',
              borderRadius: '999px',
            }
          : undefined
      }
    />
  );
}
