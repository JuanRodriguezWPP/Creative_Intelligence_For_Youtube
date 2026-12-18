/**
 * Utilidad centralizada para la nomenclatura comercial y descripción de formatos publicitarios.
 * Regla global obligatoria: todo nombre comercial de formato visible al cliente debe ir
 * precedido por la palabra "Formato" sin duplicarla y sin alterar los identificadores técnicos.
 */

export type FormatSimulationKind =
  | 'overlay-bar'
  | 'overlay-card'
  | 'overlay-qr'
  | 'end-card'
  | 'canvas';

interface FormatCatalogEntry {
  commercialName: string;
  description: string;
  simulationKind: FormatSimulationKind;
}

const FORMAT_CATALOG: Record<string, FormatCatalogEntry> = {
  branded_bar: {
    commercialName: 'Branded Bar',
    description:
      'Franja visual discreta que se integra sobre el video original para destacar el mensaje clave, la marca y un llamado a la acción sin interrumpir la narrativa audiovisual.',
    simulationKind: 'overlay-bar',
  },
  'branded-bar': {
    commercialName: 'Branded Bar',
    description:
      'Franja visual discreta que se integra sobre el video original para destacar el mensaje clave, la marca y un llamado a la acción sin interrumpir la narrativa audiovisual.',
    simulationKind: 'overlay-bar',
  },
  'branded bar': {
    commercialName: 'Branded Bar',
    description:
      'Franja visual discreta que se integra sobre el video original para destacar el mensaje clave, la marca y un llamado a la acción sin interrumpir la narrativa audiovisual.',
    simulationKind: 'overlay-bar',
  },
  canvas: {
    commercialName: 'Canvas',
    description:
      'Reduce el video original y lo integra dentro de un marco gráfico modular de marca, habilitando áreas dedicadas para el mensaje territorial, el producto y el llamado a la acción sin cubrir la escena.',
    simulationKind: 'canvas',
  },
  video_card: {
    commercialName: 'Video Card',
    description:
      'Tarjeta interactiva superpuesta en un momento clave del video que muestra información contextual del producto y un llamado a la acción directo.',
    simulationKind: 'overlay-card',
  },
  'video-card': {
    commercialName: 'Video Card',
    description:
      'Tarjeta interactiva superpuesta en un momento clave del video que muestra información contextual del producto y un llamado a la acción directo.',
    simulationKind: 'overlay-card',
  },
  'video card': {
    commercialName: 'Video Card',
    description:
      'Tarjeta interactiva superpuesta en un momento clave del video que muestra información contextual del producto y un llamado a la acción directo.',
    simulationKind: 'overlay-card',
  },
  qr: {
    commercialName: 'QR Code',
    description:
      'Código QR integrado sobre el video que permite al espectador pasar directamente desde la pantalla a una experiencia digital o página de destino desde su teléfono.',
    simulationKind: 'overlay-qr',
  },
  qr_code: {
    commercialName: 'QR Code',
    description:
      'Código QR integrado sobre el video que permite al espectador pasar directamente desde la pantalla a una experiencia digital o página de destino desde su teléfono.',
    simulationKind: 'overlay-qr',
  },
  'qr code': {
    commercialName: 'QR Code',
    description:
      'Código QR integrado sobre el video que permite al espectador pasar directamente desde la pantalla a una experiencia digital o página de destino desde su teléfono.',
    simulationKind: 'overlay-qr',
  },
  end_card: {
    commercialName: 'End Card',
    description:
      'Pantalla de cierre publicitaria al finalizar el video que concentra el mensaje principal, la identidad de marca y el llamado a la acción en una composición dedicada.',
    simulationKind: 'end-card',
  },
  'end-card': {
    commercialName: 'End Card',
    description:
      'Pantalla de cierre publicitaria al finalizar el video que concentra el mensaje principal, la identidad de marca y el llamado a la acción en una composición dedicada.',
    simulationKind: 'end-card',
  },
  'end card': {
    commercialName: 'End Card',
    description:
      'Pantalla de cierre publicitaria al finalizar el video que concentra el mensaje principal, la identidad de marca y el llamado a la acción en una composición dedicada.',
    simulationKind: 'end-card',
  },
  inbanner: {
    commercialName: 'In-Banner Video',
    description:
      'Formato que combina el video de campaña con un entorno gráfico contextual para reforzar el mensaje y facilitar la interacción del usuario.',
    simulationKind: 'canvas',
  },
  'in-banner': {
    commercialName: 'In-Banner Video',
    description:
      'Formato que combina el video de campaña con un entorno gráfico contextual para reforzar el mensaje y facilitar la interacción del usuario.',
    simulationKind: 'canvas',
  },
  'in-banner video': {
    commercialName: 'In-Banner Video',
    description:
      'Formato que combina el video de campaña con un entorno gráfico contextual para reforzar el mensaje y facilitar la interacción del usuario.',
    simulationKind: 'canvas',
  },
  carousel: {
    commercialName: 'Video Carousel',
    description:
      'Secuencia interactiva que permite presentar múltiples beneficios, modelos o mensajes adaptados dentro de una misma experiencia publicitaria.',
    simulationKind: 'overlay-card',
  },
  loopbook: {
    commercialName: 'Loopbook',
    description:
      'Formato dinámico que combina piezas visuales en secuencia continua para reforzar el recuerdo de marca y destacar atributos clave del producto.',
    simulationKind: 'canvas',
  },
  display: {
    commercialName: 'Display',
    description:
      'Pieza gráfica estática o animada que adapta el mensaje principal de la campaña al contexto de cada territorio.',
    simulationKind: 'canvas',
  },
  master: {
    commercialName: 'Video Máster',
    description:
      'Pieza audiovisual original de la campaña utilizada como referencia base sin modificaciones territoriales.',
    simulationKind: 'overlay-bar',
  },
};

function normalizeFormatKey(raw: string): string {
  return raw
    .trim()
    .replace(/^formato\s+/i, '')
    .toLowerCase();
}

/**
 * Devuelve el nombre comercial del formato siempre precedido por "Formato ",
 * evitando duplicaciones ("Formato Formato ...") y traduciendo IDs técnicos.
 */
export function formatCommercialFormatName(raw: string | null | undefined): string {
  const cleaned = (raw || '').trim();
  if (!cleaned) return '';
  const key = normalizeFormatKey(cleaned);
  const entry = FORMAT_CATALOG[key];
  if (entry) {
    return `Formato ${entry.commercialName}`;
  }
  const readable = cleaned
    .replace(/^formato\s+/i, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!readable) return '';
  const titled = readable.charAt(0).toUpperCase() + readable.slice(1);
  return `Formato ${titled}`;
}

/**
 * Devuelve una explicación comercial sencilla y basada en la documentación oficial del formato.
 */
export function getFormatCommercialDescription(raw: string | null | undefined): string {
  const key = normalizeFormatKey(raw || '');
  return FORMAT_CATALOG[key]?.description || '';
}

/**
 * Clasifica el tipo de simulación visual más fiel al funcionamiento real del formato.
 */
export function getFormatSimulationKind(raw: string | null | undefined): FormatSimulationKind {
  const key = normalizeFormatKey(raw || '');
  return FORMAT_CATALOG[key]?.simulationKind || 'canvas';
}
