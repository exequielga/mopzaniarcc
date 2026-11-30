export type AssetGroup = 'personaje' | 'objetos' | 'escenario' | 'ui' | 'audio';
export interface Asset {
  key: string;
  label: string;
  path: string;
  type: 'image' | 'svg' | 'audio';
  group: AssetGroup;
  note: string;
}

const item = (key: string, label: string, group: AssetGroup, type: Asset['type'], note: string): Asset => ({
  key, label, group, type, note, path: `assets/${group}/${key}.${type === 'image' ? 'png' : type === 'audio' ? 'wav' : 'svg'}`,
});

export const ASSETS: readonly Asset[] = [
  item('hormigon_frontal', 'Hormigón · frontal', 'personaje', 'image', 'Pose original; transparencia provisional'),
  item('hormigon_pala', 'Hormigón · con pala', 'personaje', 'image', 'Pose original; transparencia provisional'),
  item('profesionales', 'Profesionales', 'objetos', 'svg', 'Requisito lúdico'),
  item('experiencia', 'Experiencia', 'objetos', 'svg', 'Requisito lúdico'),
  item('recursos', 'Capacidad económica', 'objetos', 'svg', 'Requisito lúdico'),
  item('documentos', 'Documentación', 'objetos', 'svg', 'Requisito lúdico'),
  item('banana', 'Banana', 'objetos', 'svg', 'Distractor'),
  item('pez', 'Pez', 'objetos', 'svg', 'Distractor'),
  item('calcetin', 'Calcetín', 'objetos', 'svg', 'Distractor'),
  item('bonus', 'Estrella', 'objetos', 'svg', 'Bonificación'),
  item('canasto', 'Canasto', 'ui', 'svg', 'Elemento independiente'),
  item('fondo', 'Paisaje base', 'escenario', 'svg', 'Fondo independiente, sin interfaz'),
  ...Array.from({ length: 6 }, (_, index) => item(`puente_${index}`, `Puente · estado ${index}/5`, 'escenario', 'svg', 'Capa transparente provisional')),
  ...['inicio', 'acierto', 'error', 'combo', 'sello', 'victoria'].map(key => item(key, `Sonido · ${key}`, 'audio', 'audio', 'WAV sintético original')),
];

export const localUrl = (path: string): string => `${import.meta.env.BASE_URL}${path}`;
export const CONFIG_PATH = 'data/game.json';
