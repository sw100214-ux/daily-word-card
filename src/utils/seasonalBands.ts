// All four church-year backgrounds have a clear center between 30% and 64%.
// Compute boundaries once, in whole pixels, to avoid gaps between panels.
export function seasonalBands(
  width: number,
  height: number,
  targetWidth: number,
  targetHeight: number,
) {
  const scale = targetWidth / width;
  const single = [
    { sourceY: 0, sourceHeight: height, y: 0, height: targetHeight },
  ];
  if (Math.abs(height * scale - targetHeight) <= 2) return single;
  const top = Math.round(height * 0.3);
  const bottom = Math.round(height * 0.64);
  const topEdge = Math.round(top * scale);
  const bottomEdge = targetHeight - Math.round((height - bottom) * scale);
  if (topEdge >= bottomEdge) return single;
  return [
    { sourceY: 0, sourceHeight: top, y: 0, height: topEdge },
    {
      sourceY: top,
      sourceHeight: bottom - top,
      y: topEdge,
      height: bottomEdge - topEdge,
    },
    {
      sourceY: bottom,
      sourceHeight: height - bottom,
      y: bottomEdge,
      height: targetHeight - bottomEdge,
    },
  ];
}
