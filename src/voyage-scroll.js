// Give the hunt and chart physical scroll distance while preserving the
// original scene anchors and the threefold pacing of the descent.
const huntStart = .182;
const huntEnd = .211;
const huntDistance = .24;
const huntScale = 1 + huntDistance / (huntEnd - huntStart);
export const atlasStart = .30;
export const atlasEnd = .60;
const atlasDistance = .84;
const atlasScale = 1 + atlasDistance / (atlasEnd - atlasStart);
const totalDistance = 1.56 + atlasDistance + huntDistance;

export function toScroll(progress) {
  const hunt = Math.min(huntEnd - huntStart, Math.max(0, progress - huntStart));
  const atlas = Math.min(atlasEnd - atlasStart, Math.max(0, progress - atlasStart));
  const descent = Math.max(0, progress - .72);
  return (progress + hunt * (huntScale - 1) + atlas * (atlasScale - 1) + descent * 2) / totalDistance;
}

export function fromScroll(fraction) {
  const raw = fraction * totalDistance;
  if (raw < huntStart) return raw;
  if (raw < huntEnd + huntDistance) return huntStart + (raw - huntStart) / huntScale;
  const distance = raw - huntDistance;
  if (distance < atlasStart) return distance;
  if (distance < atlasEnd + atlasDistance) return atlasStart + (distance - atlasStart) / atlasScale;
  if (distance <= .72 + atlasDistance) return distance - atlasDistance;
  return .72 + (distance - .72 - atlasDistance) / 3;
}
