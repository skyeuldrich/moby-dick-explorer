// Give the additional folios physical scroll distance while preserving the
// original scene anchors and the threefold pacing of the descent.
export const atlasStart = .602;
export const atlasEnd = .614;
const atlasDistance = .84;
const atlasScale = 1 + atlasDistance / (atlasEnd - atlasStart);
const totalDistance = 1.56 + atlasDistance;

export function toScroll(progress) {
  const atlas = Math.min(atlasEnd - atlasStart, Math.max(0, progress - atlasStart));
  const descent = Math.max(0, progress - .72);
  return (progress + atlas * (atlasScale - 1) + descent * 2) / totalDistance;
}

export function fromScroll(fraction) {
  const distance = fraction * totalDistance;
  if (distance < atlasStart) return distance;
  if (distance < atlasEnd + atlasDistance) return atlasStart + (distance - atlasStart) / atlasScale;
  if (distance <= .72 + atlasDistance) return distance - atlasDistance;
  return .72 + (distance - .72 - atlasDistance) / 3;
}
