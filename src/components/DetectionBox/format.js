// Shared by DetectionBox and the hero canvas so labels read the same everywhere.
export function formatDetection(label, confidence) {
  return confidence == null ? label : `${label} ${confidence.toFixed(2)}`;
}
