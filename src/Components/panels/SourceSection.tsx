import { Segmented, Switch } from 'antd';
import { StateDataType } from 'url-safe-bitpacking';
import React from 'react';
import { AttributeNames } from '../../modelDefinition/enums/attributeNames';
import { getValues, setValues } from '../../modelDefinition/stateValues';
import { SourceType } from '../../modelDefinition/types/sourceType';
import { ExploreState } from '../../pattern/explore';
import { toExploreState } from '../../pattern/fromState';
import { BaseLoop } from '../../pattern/loops/types';
import { ExploreControls } from './ExploreControls';

export type IByHandProps = {
  values: any;
  onChange: (values: { [name: string]: any }) => void;
};

/** What a section looked like before the user switched to something else */
export type SourceMemory = {
  explore?: any;
  /** what explore got turned into, as long as it is not edited explore can go back to where it was */
  untouched?: string;
  /** only valid as long as explore is not touched */
  manual?: { values: any; explore: string };
  beforeOff?: { s: SourceType; v: any };
};

type ISourceSectionProps = {
  data: StateDataType;
  setData: (data: StateDataType) => void;
  attribute: AttributeNames;
  memory: SourceMemory;
  getLoop: (index: number) => BaseLoop<string>;
  offsetNames: { [setting: string]: AttributeNames };
  /** which loop explore starts with the first time, and where */
  startLoop?: number;
  startPosition: number;
  /** settings by hand that give the image that is on screen */
  getManualValues: () => { [name: string]: any };
  /** the spot on this loop that looks the most like the settings by hand */
  findClosest: (loop: number, last?: ExploreState<string>) => ExploreState<string>;
  ByHand: React.FC<IByHandProps>;
  /** label for the switch, without it the section is always on */
  switchLabel?: string;
};

export const SourceSection: React.FC<ISourceSectionProps> = (props) => {
  const { data, setData, attribute, memory, getLoop, offsetNames, startLoop = 0, startPosition, getManualValues, findClosest, ByHand, switchLabel } = props;
  const source = getValues(data[attribute]);
  const isOff = source.s === SourceType.Off;
  const withSource = (s: SourceType, v?: any) => setValues(data, { [attribute]: { s, v } });
  const startValues = { [AttributeNames.Loop]: startLoop, [AttributeNames.LoopPosition]: startPosition };

  const getClosestValues = () => {
    const last = memory.explore;
    if (last && memory.untouched === JSON.stringify(source.v)) return last;
    const loop = last?.[AttributeNames.Loop] ?? startLoop;
    const { position, offsets } = findClosest(loop, last && toExploreState(last, offsetNames));
    const offsetValues = Object.entries(offsetNames).map(([setting, name]) => [name, offsets[setting]]);
    return { [AttributeNames.Loop]: loop, [AttributeNames.LoopPosition]: position, ...Object.fromEntries(offsetValues) };
  };

  const switchTo = (type: SourceType) => {
    if (type === source.s) return;
    if (type === SourceType.Explore) {
      const next = withSource(type, getClosestValues());
      memory.manual = { values: source.v, explore: JSON.stringify(getValues(next[attribute]).v) };
      return setData(next);
    }
    memory.explore = source.v;
    // continues from what is on screen, unless the user only had a look at explore
    const { values, explore } = memory.manual ?? {};
    const next = withSource(type, explore === JSON.stringify(source.v) ? values : getManualValues());
    memory.untouched = JSON.stringify(getValues(next[attribute]).v);
    setData(next);
  };

  const toggle = (isOn: boolean) => {
    if (!isOn) {
      memory.beforeOff = source;
      return setData(withSource(SourceType.Off));
    }
    const { s, v } = memory.beforeOff ?? { s: SourceType.Explore, v: startValues };
    setData(withSource(s, v));
  };

  return (
    <>
      {switchLabel ? (
        <label className='settings-row'>
          {switchLabel}
          <Switch checked={!isOff} onChange={toggle} />
        </label>
      ) : null}
      {isOff ? null : (
        <>
          <Segmented
            block
            style={{ marginBottom: 8 }}
            options={[
              { value: SourceType.Explore, label: 'Explore' },
              { value: SourceType.Manual, label: 'Edit by hand' },
            ]}
            value={source.s}
            onChange={switchTo}
          />
          {source.s === SourceType.Explore ? (
            <ExploreControls
              loop={getLoop(source.v[AttributeNames.Loop])}
              offsetNames={offsetNames}
              values={source.v}
              onChange={(v) => setData(withSource(SourceType.Explore, v))}
            />
          ) : (
            <ByHand values={source.v} onChange={(v) => setData(withSource(SourceType.Manual, v))} />
          )}
        </>
      )}
    </>
  );
};
