import React from 'react';
import { AttributeNames } from '../../modelDefinition/enums/attributeNames';
import { PreProcessingMethodLabels } from '../../modelDefinition/types/methodSemantics';
import { LabeledSlider } from './LabeledSlider';
import { BlendControls, MethodSelect, SliderDefinition, TransformationControls } from './MethodControls';
import { IByHandProps } from './SourceSection';

const gridSliders: SliderDefinition[] = [
  [AttributeNames.GridRotation, 'Turn', -180, 180, 2],
  [AttributeNames.StretchX, 'Stretch X', -2, 2, 3],
  [AttributeNames.StretchY, 'Stretch Y', -2, 2, 3],
  [AttributeNames.ShiftX, 'Shift X', 0, 1, 3],
  [AttributeNames.ShiftY, 'Shift Y', 0, 1, 3],
];

export const TilingByHand: React.FC<IByHandProps> = ({ values, onChange }) => (
  <>
    <MethodSelect
      label='Tiling method'
      methods={PreProcessingMethodLabels}
      value={values[AttributeNames.MethodEnumPre]}
      onChange={(v) => onChange({ [AttributeNames.MethodEnumPre]: v })}
    />
    <LabeledSlider label='Strength' withInput value={values[AttributeNames.Strength]} onChange={(v) => onChange({ [AttributeNames.Strength]: v })} />
    {[
      [AttributeNames.XSpacing, 'Width'],
      [AttributeNames.YSpacing, 'Height'],
    ].map(([name, label]) => (
      <LabeledSlider key={name} label={label} withInput logarithmic min={0.1} max={100} value={values[name]} onChange={(v) => onChange({ [name]: v })} />
    ))}
    <BlendControls name='Tiling' methods={PreProcessingMethodLabels} values={values} onChange={onChange} />
    <TransformationControls label='Transform the grid' sliders={gridSliders} values={values} onChange={onChange} />
  </>
);
