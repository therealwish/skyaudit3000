export type Sortie = { id: string; longitude: number; latitude: number; aircraft: string; munition: string; payloadKg: number; date: string };
export type FieldEvent = { id: string; type: "UXO_DETECTED" | "SECTOR_CLEARED" | "DRONE_ANOMALY" | "CIVILIAN_INCIDENT" | "HISTORICAL_SORTIE"; longitude: number; latitude: number; timestamp: string; note: string };

// Generated scenario geometry for the interactive prototype; historical context sources are listed per theater.
const centers: [number, number][] = [[103.15,19.45],[103.17,19.47],[103.13,19.43],[103.19,19.44],[103.11,19.48],[103.16,19.41],[103.21,19.49],[103.09,19.44],[103.14,19.50],[103.18,19.40],[103.07,19.47],[103.23,19.43]];
const munition = ["BLU-26 Submunition · CBU-24","BLU-26 Submunition · CBU-29","BLU-63 Submunition · CBU-49","BLU-26 Submunition · CBU-24"];
export const sorties: Sortie[] = Array.from({ length: 96 }, (_, i) => {
  const [x,y] = centers[i % centers.length]; const band = Math.floor(i / centers.length);
  return { id: `THOR-SIM-${String(i+1).padStart(3,"0")}`, longitude: x + Math.sin(i*2.17)*0.004 + (band%3-1)*0.001, latitude: y + Math.cos(i*1.73)*0.003, aircraft: ["F-4","A-1","F-105","AC-130"][i%4], munition: munition[i%4], payloadKg: 180 + ((i*37)%820), date: `1970-${String(1+(i*7)%12).padStart(2,"0")}-${String(1+(i*11)%28).padStart(2,"0")}` };
});
export const villages = [
  { name: "Phonsavan", longitude: 103.16, latitude: 19.45, population: 37600 },
  { name: "Nong Tang", longitude: 103.13, latitude: 19.52, population: 2100 },
  { name: "Ban Na Thong", longitude: 103.21, latitude: 19.43, population: 940 },
  { name: "Ban Phai", longitude: 103.09, latitude: 19.48, population: 680 },
  { name: "Plain of Jars", longitude: 103.15, latitude: 19.36, population: 0 },
];
export const baselineEvents: FieldEvent[] = [
  { id: "DEMO-01", type: "UXO_DETECTED", longitude: 103.145, latitude: 19.458, timestamp: "2026-06-12T08:42:00Z", note: "BLU-26 class · report received" },
  { id: "DEMO-02", type: "SECTOR_CLEARED", longitude: 103.186, latitude: 19.432, timestamp: "2026-06-12T07:16:00Z", note: "Negative sweep · 0.8 ha" },
  { id: "DEMO-03", type: "DRONE_ANOMALY", longitude: 103.121, latitude: 19.472, timestamp: "2026-06-11T15:03:00Z", note: "Magnetometry anomaly · confidence 0.82" },
];
