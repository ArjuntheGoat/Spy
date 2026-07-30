type SpyIconProps = {
  className?: string;
  alt?: string;
};

export function SpyIcon({ className = "size-8", alt = "" }: SpyIconProps) {
  return (
    // Plain img avoids Next image optimization issues with this asset.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/spy-icon.png"
      alt={alt}
      width={64}
      height={58}
      className={`object-contain ${className}`}
      aria-hidden={alt === "" ? true : undefined}
      draggable={false}
    />
  );
}
