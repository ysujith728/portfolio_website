// The page writes these from its controls and the 3D world reads them every frame.
export const signals = {
  arrival: { walker: 0, camera: true, alarm: false },
  gate: { runs: 0, allowed: true },
  scale: { supports: 1, contradicts: 1 },
  radio: { on: false, city: 0 },
  mail: false,
};

export function send<K extends keyof typeof signals>(name: K, value: (typeof signals)[K]) { signals[name] = value; }

export const CITIES = [
  { name: "Tokyo", lat: 36, lon: 139 },
  { name: "Paris", lat: 49, lon: 2 },
  { name: "Nairobi", lat: -1, lon: 37 },
  { name: "São Paulo", lat: -23, lon: -46 },
];
