// City center coordinates — used to center the map and to place
// area markers (jittered, since we don't geocode area names yet).
export const CITY_COORDS = {
  "Lahore":       [31.5204, 74.3587],
  "Karachi":      [24.8607, 67.0011],
  "Islamabad":    [33.6844, 73.0479],
  "Rawalpindi":   [33.5651, 73.0169],
  "Faisalabad":   [31.4504, 73.1350],
  "Multan":       [30.1575, 71.5249],
  "Peshawar":     [34.0151, 71.5249],
  "Gujranwala":   [32.1877, 74.1945],
};

// deterministic small jitter so the same area name always lands
// near the same spot on the map (placeholder until real geocoding —
// see "Next steps" in PROJECT_CONTEXT.md)
export function jitterFor(name, cityCenter) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash << 5) - hash + name.charCodeAt(i);
    hash |= 0;
  }
  const dx = ((hash % 1000) / 1000 - 0.5) * 0.12;
  const dy = (((hash >> 8) % 1000) / 1000 - 0.5) * 0.12;
  return [cityCenter[0] + dy, cityCenter[1] + dx];
}
