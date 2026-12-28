import { useEffect, useMemo, useState } from "react";
import { PRODUCT_IMAGE_FALLBACK } from "../utils/constants.js";

/**
 * Menyaring sumber gambar tidak valid/kosong, menghapus duplikasi, dan selalu
 * memastikan placeholder lokal berada di urutan terakhir sebagai fallback aman.
 */
function buildCandidateList(sources, src, fallbackSrc) {
  const rawList = Array.isArray(sources)
    ? [...sources, PRODUCT_IMAGE_FALLBACK]
    : [src, fallbackSrc, PRODUCT_IMAGE_FALLBACK];

  const seen = new Set();
  const result = [];

  for (const candidate of rawList) {
    if (typeof candidate !== "string") continue;
    const trimmed = candidate.trim();
    if (!trimmed || seen.has(trimmed)) continue;
    seen.add(trimmed);
    result.push(trimmed);
  }

  return result;
}

/**
 * Komponen gambar tahan error dengan fallback berurutan:
 * sumber lokal -> sumber API -> placeholder lokal.
 * Progres index bersifat satu arah sehingga mencegah infinite fallback loop.
 */
export default function SafeImage({
  src,
  fallbackSrc,
  sources,
  alt = "",
  className = "",
  loading = "lazy",
  width,
  height,
  fetchPriority,
  onError,
  ...rest
}) {
  const candidates = useMemo(
    () => buildCandidateList(sources, src, fallbackSrc),
    [sources, src, fallbackSrc]
  );

  const candidatesKey = candidates.join("|");
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setActiveIndex(0);
  }, [candidatesKey]);

  const currentSrc = candidates[Math.min(activeIndex, candidates.length - 1)];

  const handleError = (event) => {
    setActiveIndex((prev) => (prev < candidates.length - 1 ? prev + 1 : prev));
    if (onError) {
      onError(event);
    }
  };

  return (
    <img
      {...rest}
      src={currentSrc}
      alt={alt}
      className={className}
      loading={loading}
      width={width}
      height={height}
      fetchPriority={fetchPriority}
      onError={handleError}
    />
  );
}

