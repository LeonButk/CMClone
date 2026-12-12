/** Logo-Zeichen: ein Binder mit drei Ringen. */
export function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true">
      <rect x="1" y="1" width="26" height="26" rx="7" fill="var(--action)" />
      <rect x="11" y="6" width="11" height="16" rx="2" fill="var(--on-action)" opacity="0.95" />
      <circle cx="7.5" cy="9" r="1.8" fill="var(--straw)" />
      <circle cx="7.5" cy="14" r="1.8" fill="var(--straw)" />
      <circle cx="7.5" cy="19" r="1.8" fill="var(--straw)" />
    </svg>
  );
}
