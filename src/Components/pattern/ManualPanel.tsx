import { Button, Segmented, Select, Switch } from 'antd';
import React from 'react';
import { AttributeNames } from '../../modelDefinition/enums/attributeNames';
import { MainMethodLabels } from '../../modelDefinition/types/methodSemantics';
import { MAX_LAYERS, Nesting } from '../../pattern/types';
import { IconRenderer } from '../parametrics/IconRenderer';
import { LabeledSlider } from './LabeledSlider';

const layerNames = ['Outer', 'Middle', 'Inner'];
const methodOptions = MainMethodLabels.map(({ value, label }) => ({ value, label: <IconRenderer name={label} /> }));

type TransformationSlider = [name: AttributeNames, label: string, limit: number, precision: number];
const transformationSliders: TransformationSlider[] = [
  [AttributeNames.RotationX, 'Tilt X', 180, 2],
  [AttributeNames.RotationY, 'Tilt Y', 180, 2],
  [AttributeNames.RotationZ, 'Turn', 180, 2],
  [AttributeNames.StretchX, 'Stretch X', 2, 3],
  [AttributeNames.StretchY, 'Stretch Y', 2, 3],
  [AttributeNames.CenterX, 'Center X', 50, 3],
  [AttributeNames.CenterY, 'Center Y', 50, 3],
];

type ILayerCardProps = {
  name: string;
  values: any;
  /** the outermost layer is always fully present */
  isOuter: boolean;
  onChange: (values: { [name: string]: any }) => void;
  onRemove?: () => void;
};

const LayerCard: React.FC<ILayerCardProps> = ({ name, values, isOuter, onChange, onRemove }) => {
  const { s: hasBlend, v: blend } = values[AttributeNames.Blend];
  const { s: hasTransformation, v: transformation } = values[AttributeNames.Transformation];

  return (
    <details className='layer-card' open={isOuter}>
      <summary>
        <strong>{name}</strong> {MainMethodLabels[values[AttributeNames.MethodEnumMain]].label}
      </summary>
      <Select
        aria-label={`${name} method`}
        style={{ width: '100%' }}
        options={methodOptions}
        value={values[AttributeNames.MethodEnumMain]}
        onChange={(v) => onChange({ [AttributeNames.MethodEnumMain]: v })}
      />
      <LabeledSlider
        label='Scale'
        withInput
        logarithmic
        min={0.001}
        max={1000}
        value={values[AttributeNames.MethodScale]}
        onChange={(v) => onChange({ [AttributeNames.MethodScale]: v })}
      />
      {isOuter ? null : (
        <LabeledSlider label='Amount' withInput value={values[AttributeNames.Amount]} onChange={(v) => onChange({ [AttributeNames.Amount]: v })} />
      )}
      <label className='pattern-panel-row'>
        Blend with a second method
        <Switch size='small' checked={hasBlend} onChange={(s) => onChange({ [AttributeNames.Blend]: { s } })} />
      </label>
      {hasBlend ? (
        <>
          <Select
            aria-label={`${name} second method`}
            style={{ width: '100%' }}
            options={methodOptions}
            value={blend[AttributeNames.MethodEnumBlend]}
            onChange={(v) => onChange({ [AttributeNames.Blend]: { s: true, v: { [AttributeNames.MethodEnumBlend]: v } } })}
          />
          <LabeledSlider
            label='Blend'
            withInput
            value={blend[AttributeNames.BlendAmount]}
            onChange={(v) => onChange({ [AttributeNames.Blend]: { s: true, v: { [AttributeNames.BlendAmount]: v } } })}
          />
        </>
      ) : null}
      <label className='pattern-panel-row'>
        Transform
        <Switch size='small' checked={hasTransformation} onChange={(s) => onChange({ [AttributeNames.Transformation]: { s } })} />
      </label>
      {hasTransformation ? (
        <details>
          <summary>Adjust the transformation</summary>
          {transformationSliders.map(([attribute, label, limit, precision]) => (
            <LabeledSlider
              key={attribute}
              label={label}
              withInput
              min={-limit}
              max={limit}
              precision={precision}
              value={transformation[attribute]}
              onChange={(v) => onChange({ [AttributeNames.Transformation]: { s: true, v: { [attribute]: v } } })}
            />
          ))}
        </details>
      ) : null}
      {onRemove ? (
        <Button size='small' style={{ marginTop: 6 }} aria-label={`Remove ${name.toLowerCase()} layer`} onClick={onRemove}>
          Remove layer
        </Button>
      ) : null}
    </details>
  );
};

type IManualPanelProps = {
  values: any;
  onChange: (values: { [name: string]: any }) => void;
};

export const ManualPanel: React.FC<IManualPanelProps> = ({ values, onChange }) => {
  const layers: any[] = values[AttributeNames.Layers].v;

  const setLayers = (v: any[], s = v.length) => onChange({ [AttributeNames.Layers]: { s, v } });
  // layers that are undefined stay as they are
  const setLayer = (index: number, layer: any) => setLayers(layers.map((_, i) => (i === index ? layer : undefined)));

  return (
    <>
      {layers.map((layer, i) => (
        <LayerCard
          key={i}
          name={layerNames[i]}
          values={layer}
          isOuter={i === 0}
          onChange={(v) => setLayer(i, v)}
          onRemove={layers.length > 1 ? () => setLayers(layers.filter((_, j) => j !== i)) : undefined}
        />
      ))}
      {layers.length < MAX_LAYERS ? (
        <Button block onClick={() => setLayers([], layers.length + 1)}>
          Add a layer inside
        </Button>
      ) : null}
      <div className='layer-card'>
        {layers.length > 1 ? (
          <div className='pattern-panel-row'>
            Inner layers act
            <Segmented
              size='small'
              options={[
                { value: Nesting.Even, label: 'Evenly' },
                { value: Nesting.FromCenter, label: 'From the center' },
              ]}
              value={values[AttributeNames.Nesting]}
              onChange={(v) => onChange({ [AttributeNames.Nesting]: v })}
            />
          </div>
        ) : null}
        <LabeledSlider
          label='Contrast'
          withInput
          max={2}
          precision={2}
          value={values[AttributeNames.Contrast]}
          onChange={(v) => onChange({ [AttributeNames.Contrast]: v })}
        />
      </div>
    </>
  );
};
