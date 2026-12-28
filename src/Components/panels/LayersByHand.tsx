import { Button, Segmented } from 'antd';
import React from 'react';
import { AttributeNames } from '../../modelDefinition/enums/attributeNames';
import { MainMethodLabels } from '../../modelDefinition/types/methodSemantics';
import { MAX_LAYERS, Nesting } from '../../pattern/types';
import { LabeledSlider } from './LabeledSlider';
import { BlendControls, MethodSelect, SliderDefinition, TransformationControls } from './MethodControls';
import { IByHandProps } from './SourceSection';

const layerNames = ['Outer', 'Middle', 'Inner'];

const transformationSliders: SliderDefinition[] = [
  [AttributeNames.RotationX, 'Tilt X', -180, 180, 2],
  [AttributeNames.RotationY, 'Tilt Y', -180, 180, 2],
  [AttributeNames.RotationZ, 'Turn', -180, 180, 2],
  [AttributeNames.StretchX, 'Stretch X', -2, 2, 3],
  [AttributeNames.StretchY, 'Stretch Y', -2, 2, 3],
  [AttributeNames.CenterX, 'Centre X', -50, 50, 3],
  [AttributeNames.CenterY, 'Centre Y', -50, 50, 3],
];

type ILayerCardProps = {
  name: string;
  values: any;
  /** the outermost layer is always fully present */
  isOuter: boolean;
  onChange: (values: { [name: string]: any }) => void;
  onRemove?: () => void;
};

const LayerCard: React.FC<ILayerCardProps> = ({ name, values, isOuter, onChange, onRemove }) => (
  <details open={isOuter}>
    <summary>
      <strong>{name}</strong> {MainMethodLabels[values[AttributeNames.MethodEnumMain]].label}
    </summary>
    <MethodSelect
      label={`${name} method`}
      methods={MainMethodLabels}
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
    <BlendControls name={name} methods={MainMethodLabels} values={values} onChange={onChange} />
    <TransformationControls label='Transform' sliders={transformationSliders} values={values} onChange={onChange} />
    {onRemove ? (
      <Button size='small' style={{ marginTop: 6 }} aria-label={`Remove ${name.toLowerCase()} layer`} onClick={onRemove}>
        Remove layer
      </Button>
    ) : null}
  </details>
);

export const LayersByHand: React.FC<IByHandProps> = ({ values, onChange }) => {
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
      <div className='side-panel-group'>
        {layers.length > 1 ? (
          <div className='side-panel-row'>
            Inner layers act
            <Segmented
              size='small'
              options={[
                { value: Nesting.Even, label: 'Evenly' },
                { value: Nesting.FromCenter, label: 'From the centre' },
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
