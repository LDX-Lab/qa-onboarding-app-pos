type Props = {
  glyph: string;
  color: string;
  name: string;
  className?: string;
};

export function ProductImage({ glyph, color, name, className }: Props) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200"><rect width="320" height="200" rx="12" fill="${color}" fill-opacity="0.18"/><text x="160" y="132" font-size="88" text-anchor="middle">${glyph}</text></svg>`;
  const src = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;

  return (
    <img
      src={src}
      alt={name}
      className={className ?? "h-32 w-full rounded-lg object-cover"}
    />
  );
}
