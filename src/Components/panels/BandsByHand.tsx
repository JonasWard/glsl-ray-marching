import React from 'react';
import { AttributeNames } from '../../modelDefinition/enums/attributeNames';
import { PostProcessingMethodLabels } from '../../modelDefinition/types/methodSemantics';
import { LabeledSlider } from './LabeledSlider';
import { BlendControls, MethodSelect } from './MethodControls';
import { IByHandProps } from './SourceSection';

export const BandsByHand: React.FC<IByHandProps> = ({ values, onChange }) => (
  <>
    <MethodSelect
      label='Bands method'
      methods={PostProcessingMethodLabels}
      value={values[AttributeNames.MethodEnumPost]}
      onChange={(v) => onChange({ [AttributeNames.MethodEnumPost]: v })}
    />
    <LabeledSlider label='Strength' withInput value={values[AttributeNames.Strength]} onChange={(v) => onChange({ [AttributeNames.Strength]: v })} />
    <LabeledSlider
      label='Contrast'
      withInput
      max={2}
      value={values[AttributeNames.Contrast]}
      onChange={(v) => onChange({ [AttributeNames.Contrast]: v })}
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
    <LabeledSlider
      label='Phase'
      withInput
      max={360}
      precision={1}
      value={values[AttributeNames.Phase]}
      onChange={(v) => onChange({ [AttributeNames.Phase]: v })}
    />
    <BlendControls name='Bands' methods={PostProcessingMethodLabels} values={values} onChange={onChange} />
  </>
);
