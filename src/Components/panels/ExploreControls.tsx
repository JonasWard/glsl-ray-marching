import { Button } from 'antd';
import React, { useState } from 'react';
import { AttributeNames } from '../../modelDefinition/enums/attributeNames';
import { getOffsets, getPositionForSlider, getSettings, getSliderForPosition } from '../../pattern/explore';
import { toExploreState } from '../../pattern/fromState';
import { BaseLoop } from '../../pattern/loops/types';
import { LabeledSlider } from './LabeledSlider';

type IExploreControlsProps = {
  loop: BaseLoop<string>;
  /** where the offset of each setting is stored */
  offsetNames: { [setting: string]: AttributeNames };
  values: any;
  onChange: (values: { [name: string]: number }) => void;
};

const capitalize = (s: string) => s[0].toUpperCase() + s.slice(1);

export const ExploreControls: React.FC<IExploreControlsProps> = ({ loop, offsetNames, values, onChange }) => {
  const [showSettings, setShowSettings] = useState(false);
  const names = Object.keys(offsetNames);
  const state = toExploreState(values, offsetNames);
  const settings = getSettings(loop, state);
  const hasOffsets = Object.values(state.offsets).some((v) => v !== 0);

  const toValues = (offsets: { [setting: string]: number }) => Object.fromEntries(names.map((name) => [offsetNames[name], offsets[name]]));
  // moves along the loop while the other settings stay what they are
  const setPosition = (position: number) => onChange({ [AttributeNames.LoopPosition]: position, ...toValues(getOffsets(loop, position, settings)) });
  const setSetting = (name: string, value: number) => onChange({ [offsetNames[name]]: getOffsets(loop, state.position, { ...settings, [name]: value })[name] });

  return (
    <>
      <LabeledSlider
        label='Explore'
        value={getSliderForPosition(loop, state.position)}
        onChange={(v) => onChange({ [AttributeNames.LoopPosition]: getPositionForSlider(loop, v) })}
      />
      <div className='side-panel-row'>
        <Button size='small' aria-expanded={showSettings} onClick={() => setShowSettings(!showSettings)}>
          {showSettings ? 'Hide settings' : 'Fine-tune'}
        </Button>
        {hasOffsets ? (
          <Button size='small' onClick={() => onChange(toValues(Object.fromEntries(names.map((name) => [name, 0]))))}>
            Undo my changes
          </Button>
        ) : null}
      </div>
      {showSettings ? (
        <>
          <LabeledSlider label='Position' max={100} value={state.position} onChange={setPosition} />
          {names.map((name) => (
            <LabeledSlider key={name} label={capitalize(name)} precision={2} value={settings[name]} onChange={(v) => setSetting(name, v)} />
          ))}
        </>
      ) : null}
    </>
  );
};
