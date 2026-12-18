export default function BrandLogo({
  size = 'md',
  variant = 'default',
  subtitle,
  className = '',
}) {
  const isInverse = variant === 'inverse';
  const wordmarkSize =
    size === 'sm'
      ? 'text-[1.25rem]'
      : isInverse
        ? 'text-[1.65rem]'
        : 'text-[1.45rem]';

  const primaryWord = isInverse ? 'text-on-primary' : 'text-on-surface';
  const accentWord = isInverse ? 'text-cyan-accent-container' : 'text-primary';
  const subColor = isInverse ? 'text-primary-95' : 'text-on-surface-variant';

  return (
    <span className={`inline-flex flex-col leading-none ${className}`}>
      <span
        className={`font-brand font-extrabold tracking-[-0.03em] ${wordmarkSize} ${primaryWord}`}
      >
        Health<span className={accentWord}>Vault</span>
      </span>
      {subtitle && (
        <span className={`font-body text-body-sm mt-1 ${subColor}`}>{subtitle}</span>
      )}
    </span>
  );
}
