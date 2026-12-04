import { CreativeServicesSection } from '../report.models';

export const CREATIVE_SERVICES_MOCK: CreativeServicesSection = {
  title: 'Creative Solutions',
  subtitle: 'De la oportunidad a la ejecución creativa.',
  description: 'Formatos diseñados para activar las oportunidades identificadas en cada territorio. Todos los formatos pueden ser producidos con Creative Services.',
  formats: [
    {
      id: 'branded_bar',
      name: 'Branded Bar',
      description: 'Barra gráfica persistente (lateral, superior o inferior) superpuesta al video que refuerza la marca, promociones o mensajes clave sin interrumpir el contenido.',
      preview: { url: 'assets/formats/Formats Gifs/BrandedBar.gif', type: 'gif', alt: 'Preview de Branded Bar' },
      idealFor: ['Branding Continuo', 'Ofertas y Precios', 'Consideración', 'CTA Claro'],
      relatedOpportunityType: 'ADAPT',
      available: true,
      capabilities: ['personalize', 'amplify'],
    },
    {
      id: 'video_card',
      name: 'Video Card',
      description: 'Tarjeta o frame dinámico (3 a 5 segundos) insertado en apertura, intermedio o cierre del video para comunicar beneficios clave, información complementaria del producto o una llamada a la acción contundente.',
      preview: { url: 'assets/formats/Formats Gifs/VideoCard.gif', type: 'gif', alt: 'Preview de Video Card' },
      idealFor: ['Educación de Producto', 'Storytelling', 'Cierres Contundentes', 'Dirección y Engagement'],
      relatedOpportunityType: 'EXPLORE',
      available: true,
      capabilities: ['personalize', 'amplify'],
    },
    {
      id: 'canvas',
      name: 'Canvas',
      description: 'Lienzo perimetral de marca que enmarca el video y amplía el espacio visual alrededor del master para mostrar mensajes territoriales, datos contextuales o elementos gráficos inmersivos.',
      preview: { url: 'assets/formats/Formats Gifs/Canvas.gif', type: 'gif', alt: 'Preview de Canvas' },
      idealFor: ['Contexto Territorial', 'Relevancia Local', 'Impacto Visual', 'Atención'],
      relatedOpportunityType: 'EXPLORE',
      available: true,
      capabilities: ['personalize', 'amplify'],
    },
    {
      id: 'qr_code',
      name: 'QR Code',
      description: 'Integración estratégica de un código QR dinámico en pantalla que conecta la experiencia de video en CTV o YouTube directamente con una acción digital desde el celular.',
      preview: { url: 'assets/formats/Formats Gifs/QR_Code.gif', type: 'gif', alt: 'Preview de QR Code' },
      idealFor: ['Conversión Directa', 'Tráfico a Landing', 'Conexión Omnicanal', 'Activación Móvil'],
      relatedOpportunityType: 'ADAPT',
      available: true,
      capabilities: ['personalize', 'amplify'],
    },
  ],
};
