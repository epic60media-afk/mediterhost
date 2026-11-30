import type { PhotoView } from "@/lib/data/catalog";

export function PhotoFigure({ photo, alt, creditLabel, sourceLabel, locked = false }: { photo: PhotoView; alt: string; creditLabel: string; sourceLabel: string; locked?: boolean }) {
  return (
    <figure className="overflow-hidden rounded-2xl border border-navy-100 bg-white">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={photo.src}
        alt={alt}
        width={photo.width}
        height={photo.height}
        loading="lazy"
        decoding="async"
        className={`h-auto w-full bg-navy-50 object-cover ${locked ? "locked-art" : ""}`}
        style={{ aspectRatio: `${photo.width} / ${photo.height}` }}
      />
      <figcaption className="px-3 py-2 text-[11.5px] leading-snug text-navy-500">
        {photo.caption && <span className="block font-semibold text-navy-700">{photo.caption}</span>}
        <span>{creditLabel}</span>
        {photo.sourceUrl && (
          <>
            {" · "}
            <a href={photo.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
              {sourceLabel}
            </a>
          </>
        )}
      </figcaption>
    </figure>
  );
}
