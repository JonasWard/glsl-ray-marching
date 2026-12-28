import { Button } from 'antd';
import React, { useState } from 'react';
import { AttributeNames } from '../../modelDefinition/enums/attributeNames';
import { getOffsets, getPositionForSlider, getSettings, getSliderForPosition } from '../../pattern/explore';
import { exploreStateFromValues } from '../../pattern/fromState';
import { getLayerLoop } from '../../pattern/loops';
import { LayerSetting, Settings } from '../../pattern/loops/types';
import { LabeledSlider } from './LabeledSlider';

const offsetNames: { [name in LayerSetting]: AttributeNames } = {
  complexity: AttributeNames.ComplexityOffset,
  intensity: AttributeNames.IntensityOffset,
  distortion: AttributeNames.DistortionOffset,
  misalignment: AttributeNames.MisalignmentOffset,
};
const labels: [LayerSetting, string][] = [
  ['complexity', 'Complexity'],
  ['intensity', 'Intensity'],
  ['distortion', 'Distortion'],
  ['misalignment', 'Misalignment'],
];
const noOffsets: Settings<LayerSetting> = { complexity: 0, intensity: 0, distortion: 0, misalignment: 0 };

const offsetValues = (offsets: Settings<LayerSetting>) => Object.fromEntries(labels.map(([name]) => [offsetNames[name], offsets[name]]));

type IExplorePanelProps = {
  values: any;
  onChange: (values: { [name: string]: number }) => void;
};

export const ExplorePanel: React.FC<IExplorePanelProps> = ({ values, onChange }) => {
  const [showSettings, setShowSettings] = useState(false);
  const loop = getLayerLoop(values[AttributeNames.Loop]);
  const state = exploreStateFromValues(values);
  const settings = getSettings(loop, state);
  const hasOffsets = Object.values(state.offsets).some((v) => v !== 0);

  // moves along the loop while the other settings stay what they are
  const setPosition = (position: number) => onChange({ [AttributeNames.LoopPosition]: position, ...offsetValues(getOffsets(loop, position, settings)) });
  const setSetting = (name: LayerSetting, value: number) =>
    onChange({ [offsetNames[name]]: getOffsets(loop, state.position, { ...settings, [name]: value })[name] });

  return (
    <>
      <LabeledSlider
        label='Explore'
        value={getSliderForPosition(loop, state.position)}
        onChange={(v) => onChange({ [AttributeNames.LoopPosition]: getPositionForSlider(loop, v) })}
      />
      <div className='pattern-panel-row'>
        <Button size='small' aria-expanded={showSettings} onClick={() => setShowSettings(!showSettings)}>
          {showSettings ? 'Hide settings' : 'Fine-tune'}
        </Button>
        {hasOffsets ? (
          <Button size='small' onClick={() => onChange(offsetValues(noOffsets))}>
            Undo my changes
          </Button>
        ) : null}
      </div>
      {showSettings ? (
        <>
          <LabeledSlider label='Pattern' max={100} value={state.position} onChange={setPosition} />
          {labels.map(([name, label]) => (
            <LabeledSlider key={name} label={label} precision={2} value={settings[name]} onChange={(v) => setSetting(name, v)} />
          ))}
        </>
      ) : null}
    </>
  );
};
