/**
 * Registro de países LATAM: normaliza nombres de país del wizard (ej. "México", "Colombia")
 * a códigos ISO-2 estables para particionamiento SQL y provee bounding boxes nacionales.
 */

export interface CountryGeoConfig {
  code: string;
  name: string;
  aliases: string[];
  bbox: {
    minLng: number;
    maxLng: number;
    minLat: number;
    maxLat: number;
  };
}

export const LATAM_COUNTRIES: CountryGeoConfig[] = [
  {
    code: 'MX',
    name: 'México',
    aliases: ['mexico', 'méxico', 'mx', 'mex'],
    bbox: { minLng: -118.5, maxLng: -86.5, minLat: 14.3, maxLat: 32.8 },
  },
  {
    code: 'CO',
    name: 'Colombia',
    aliases: ['colombia', 'co', 'col'],
    bbox: { minLng: -79.2, maxLng: -66.8, minLat: -4.3, maxLat: 13.5 },
  },
  {
    code: 'CL',
    name: 'Chile',
    aliases: ['chile', 'cl', 'chl'],
    bbox: { minLng: -75.7, maxLng: -66.4, minLat: -56.0, maxLat: -17.4 },
  },
  {
    code: 'PE',
    name: 'Perú',
    aliases: ['peru', 'perú', 'pe', 'per'],
    bbox: { minLng: -81.4, maxLng: -68.6, minLat: -18.4, maxLat: 0.1 },
  },
  {
    code: 'AR',
    name: 'Argentina',
    aliases: ['argentina', 'ar', 'arg'],
    bbox: { minLng: -73.6, maxLng: -53.6, minLat: -55.2, maxLat: -21.7 },
  },
  {
    code: 'BR',
    name: 'Brasil',
    aliases: ['brasil', 'brazil', 'br', 'bra'],
    bbox: { minLng: -74.0, maxLng: -34.7, minLat: -33.8, maxLat: 5.3 },
  },
  {
    code: 'EC',
    name: 'Ecuador',
    aliases: ['ecuador', 'ec', 'ecu'],
    bbox: { minLng: -81.1, maxLng: -75.1, minLat: -5.1, maxLat: 1.5 },
  },
  {
    code: 'UY',
    name: 'Uruguay',
    aliases: ['uruguay', 'uy', 'ury'],
    bbox: { minLng: -58.5, maxLng: -53.0, minLat: -35.0, maxLat: -30.0 },
  },
  {
    code: 'PY',
    name: 'Paraguay',
    aliases: ['paraguay', 'py', 'pry'],
    bbox: { minLng: -62.7, maxLng: -54.2, minLat: -27.7, maxLat: -19.2 },
  },
  {
    code: 'BO',
    name: 'Bolivia',
    aliases: ['bolivia', 'bo', 'bol'],
    bbox: { minLng: -69.7, maxLng: -57.4, minLat: -23.0, maxLat: -9.6 },
  },
  {
    code: 'CR',
    name: 'Costa Rica',
    aliases: ['costa rica', 'cr', 'cri'],
    bbox: { minLng: -86.0, maxLng: -82.5, minLat: 8.0, maxLat: 11.3 },
  },
  {
    code: 'PA',
    name: 'Panamá',
    aliases: ['panama', 'panamá', 'pa', 'pan'],
    bbox: { minLng: -83.1, maxLng: -77.1, minLat: 7.1, maxLat: 9.7 },
  },
  {
    code: 'GT',
    name: 'Guatemala',
    aliases: ['guatemala', 'gt', 'gtm'],
    bbox: { minLng: -92.3, maxLng: -88.1, minLat: 13.7, maxLat: 17.9 },
  },
  {
    code: 'DO',
    name: 'República Dominicana',
    aliases: ['republica dominicana', 'república dominicana', 'dominican republic', 'do', 'dom'],
    bbox: { minLng: -72.1, maxLng: -68.3, minLat: 17.4, maxLat: 20.0 },
  },
  {
    code: 'SV',
    name: 'El Salvador',
    aliases: ['el salvador', 'sv', 'slv'],
    bbox: { minLng: -90.2, maxLng: -87.6, minLat: 13.1, maxLat: 14.5 },
  },
  {
    code: 'HN',
    name: 'Honduras',
    aliases: ['honduras', 'hn', 'hnd'],
    bbox: { minLng: -89.4, maxLng: -83.1, minLat: 12.9, maxLat: 16.6 },
  },
  {
    code: 'PR',
    name: 'Puerto Rico',
    aliases: ['puerto rico', 'pr', 'pri'],
    bbox: { minLng: -67.3, maxLng: -65.2, minLat: 17.8, maxLat: 18.6 },
  },
];

function stripAccents(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function resolveCountryConfig(rawCountry?: string): CountryGeoConfig {
  const cleaned = stripAccents(rawCountry || 'MX');
  for (const c of LATAM_COUNTRIES) {
    if (c.code.toLowerCase() === cleaned || c.aliases.some(a => stripAccents(a) === cleaned)) {
      return c;
    }
  }
  // Fallback genérico si entra un país fuera del listado base
  const fallbackCode = cleaned.slice(0, 2).toUpperCase() || 'MX';
  return {
    code: fallbackCode,
    name: rawCountry?.trim() || fallbackCode,
    aliases: [cleaned],
    bbox: { minLng: -118.5, maxLng: -34.7, minLat: -56.0, maxLat: 32.8 },
  };
}
