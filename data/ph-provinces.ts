// data/ph-provinces.ts
// ISO 3166-2:PH subdivision codes → names, used to label chat messages
// with the sender's province (from Vercel's x-vercel-ip-country-region header).

export const PH_SUBDIVISIONS: Record<string, string> = {
  // Provinces
  ABR: "Abra", AGN: "Agusan del Norte", AGS: "Agusan del Sur", AKL: "Aklan", ALB: "Albay",
  ANT: "Antique", APA: "Apayao", AUR: "Aurora", BAS: "Basilan", BAN: "Bataan", BTN: "Batanes",
  BTG: "Batangas", BEN: "Benguet", BIL: "Biliran", BOH: "Bohol", BUK: "Bukidnon", BUL: "Bulacan",
  CAG: "Cagayan", CAN: "Camarines Norte", CAS: "Camarines Sur", CAM: "Camiguin", CAP: "Capiz",
  CAT: "Catanduanes", CAV: "Cavite", CEB: "Cebu", COM: "Davao de Oro", NCO: "Cotabato",
  DAV: "Davao del Norte", DAS: "Davao del Sur", DVO: "Davao Occidental", DAO: "Davao Oriental",
  DIN: "Dinagat Islands", EAS: "Eastern Samar", GUI: "Guimaras", IFU: "Ifugao", ILN: "Ilocos Norte",
  ILS: "Ilocos Sur", ILI: "Iloilo", ISA: "Isabela", KAL: "Kalinga", LUN: "La Union", LAG: "Laguna",
  LAN: "Lanao del Norte", LAS: "Lanao del Sur", LEY: "Leyte", MAG: "Maguindanao",
  MGN: "Maguindanao del Norte", MGS: "Maguindanao del Sur", MAD: "Marinduque", MAS: "Masbate",
  MSC: "Misamis Occidental", MSR: "Misamis Oriental", MOU: "Mountain Province",
  NEC: "Negros Occidental", NER: "Negros Oriental", NSA: "Northern Samar", NUE: "Nueva Ecija",
  NUV: "Nueva Vizcaya", MDC: "Occidental Mindoro", MDR: "Oriental Mindoro", PLW: "Palawan",
  PAM: "Pampanga", PAN: "Pangasinan", QUE: "Quezon", QUI: "Quirino", RIZ: "Rizal", ROM: "Romblon",
  WSA: "Samar", SAR: "Sarangani", SIG: "Siquijor", SOR: "Sorsogon", SCO: "South Cotabato",
  SLE: "Southern Leyte", SUK: "Sultan Kudarat", SLU: "Sulu", SUN: "Surigao del Norte",
  SUR: "Surigao del Sur", TAR: "Tarlac", TAW: "Tawi-Tawi", ZMB: "Zambales",
  ZAN: "Zamboanga del Norte", ZAS: "Zamboanga del Sur", ZSI: "Zamboanga Sibugay",
  // Metro Manila and regions (some lookups only resolve to region level)
  "00": "Metro Manila", "01": "Ilocos Region", "02": "Cagayan Valley", "03": "Central Luzon",
  "05": "Bicol", "06": "Western Visayas", "07": "Central Visayas", "08": "Eastern Visayas",
  "09": "Zamboanga Peninsula", "10": "Northern Mindanao", "11": "Davao Region", "12": "Soccsksargen",
  "13": "Caraga", "14": "BARMM", "15": "Cordillera", "40": "Calabarzon", "41": "Mimaropa",
};
