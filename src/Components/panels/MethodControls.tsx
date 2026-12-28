import { Select, Switch } from 'antd';
import React from 'react';
import { AttributeNames } from '../../modelDefinition/enums/attributeNames';
import { IconRenderer } from '../parametrics/IconRenderer';
import { LabeledSlider } from './LabeledSlider';

type MethodLabels = { value: number; label: string }[];

type IMethodSelectProps = {
  label: string;
  methods: MethodLabels;
  value: number;
  onChange: (value: number) => void;
};

export const MethodSelect: React.FC<IMethodSelectProps> = ({ label, methods, value, onChange }) => (
  <Select
    aria-label={label}
    style={{ width: '100%' }}
    options={methods.map((method) => ({ value: method.value, label: <IconRenderer name={method.label} /> }))}
    value={value}
    onChange={onChange}
  />
);

type IBlendControlsProps = {
  /** what is blended, for screen readers */
  name: string;
  methods: MethodLabels;
  values: any;
  onChange: (values: { [name: string]: any }) => void;
};

/** Optional second method */
export const BlendControls: React.FC<IBlendControlsProps> = ({ name, methods, values, onChange }) => {
  const { s: hasBlend, v: blend } = values[AttributeNames.Blend];
  const setBlend = (v: { [name: string]: number }) => onChange({ [AttributeNames.Blend]: { s: true, v } });

  return (
    <>
      <label className='side-panel-row'>
        Blend with a second method
        <Switch size='small' checked={hasBlend} onChange={(s) => onChange({ [AttributeNames.Blend]: { s } })} />
      </label>
      {hasBlend ? (
        <>
          <MethodSelect
            label={`${name} second method`}
            methods={methods}
            value={blend[AttributeNames.MethodEnumBlend]}
            onChange={(v) => setBlend({ [AttributeNames.MethodEnumBlend]: v })}
          />
          <LabeledSlider label='Blend' withInput value={blend[AttributeNames.BlendAmount]} onChange={(v) => setBlend({ [AttributeNames.BlendAmount]: v })} />
        </>
      ) : null}
    </>
  );
};

/** name, label, minimum, maximum and precision */
export type SliderDefinition = [name: AttributeNames, label: string, min: number, max: number, precision: number];

type ITransformationControlsProps = {
  label: string;
  sliders: SliderDefinition[];
  values: any;
  onChange: (values: { [name: string]: any }) => void;
};

/** Optional transformation, folded away because it has many settings */
export const TransformationControls: React.FC<ITransformationControlsProps> = ({ label, sliders, values, onChange }) => {
  const { s: hasTransformation, v: transformation } = values[AttributeNames.Transformation];

  return (
    <>
      <label className='side-panel-row'>
        {label}
        <Switch size='small' checked={hasTransformation} onChange={(s) => onChange({ [AttributeNames.Transformation]: { s } })} />
      </label>
      {hasTransformation ? (
        <details>
          <summary>Adjust the transformation</summary>
          {sliders.map(([name, sliderLabel, min, max, precision]) => (
            <LabeledSlider
              key={name}
              label={sliderLabel}
              withInput
              min={min}
              max={max}
              precision={precision}
              value={transformation[name]}
              onChange={(v) => onChange({ [AttributeNames.Transformation]: { s: true, v: { [name]: v } } })}
            />
          ))}
        </details>
      ) : null}
    </>
  );
};
