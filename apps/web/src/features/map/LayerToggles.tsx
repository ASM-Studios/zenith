import { useTranslation } from 'react-i18next';

const mapLayers = ['radar', 'clouds', 'aurora'] as const;
export type MapLayer = (typeof mapLayers)[number];
export type EnabledLayers = Record<MapLayer, boolean>;

interface LayerTogglesProps {
  enabled: EnabledLayers;
  onToggle: (layer: MapLayer) => void;
}

export function LayerToggles({ enabled, onToggle }: LayerTogglesProps) {
  const { t } = useTranslation();
  return (
    <fieldset className="map-layers">
      <legend>{t('map.layers')}</legend>
      {mapLayers.map((layer) => (
        <label key={layer}>
          <input type="checkbox" checked={enabled[layer]} onChange={() => onToggle(layer)} />
          {t(`map.${layer}.name`)}
        </label>
      ))}
    </fieldset>
  );
}
