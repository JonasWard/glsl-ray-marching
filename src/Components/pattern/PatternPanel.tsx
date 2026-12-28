import { Segmented } from 'antd';
import { StateDataType } from 'url-safe-bitpacking';
import React, { useRef } from 'react';
import { AttributeNames } from '../../modelDefinition/enums/attributeNames';
import { getValues, setValues } from '../../modelDefinition/stateValues';
import { SourceType } from '../../modelDefinition/types/sourceType';
import { patternFromState } from '../../pattern/fromState';
import { manualValuesFromPattern } from '../../pattern/toState';
import { ExplorePanel } from './ExplorePanel';
import { ManualPanel } from './ManualPanel';
import './pattern-panel.css';

/** where explore starts when a link only had manual settings */
const defaultExplore = { [AttributeNames.LoopPosition]: 25 };

type IPatternPanelProps = {
  data: StateDataType;
  setData: (data: StateDataType) => void;
};

export const PatternPanel: React.FC<IPatternPanelProps> = ({ data, setData }) => {
  const lastExplore = useRef<any>(defaultExplore);
  const lastManual = useRef<{ values: any; explore: string }>();
  const source = getValues(data[AttributeNames.Source]);
  const setSource = (s: SourceType, v: any) => setData(setValues(data, { [AttributeNames.Source]: { s, v } }));

  const switchTo = (type: SourceType) => {
    if (type === source.s) return;
    if (type === SourceType.Explore) {
      const next = setValues(data, { [AttributeNames.Source]: { s: type, v: lastExplore.current } });
      lastManual.current = { values: source.v, explore: JSON.stringify(getValues(next[AttributeNames.Source]).v) };
      return setData(next);
    }
    lastExplore.current = source.v;
    // manual continues from what is on screen, unless the user only had a look at explore
    const { values, explore } = lastManual.current ?? {};
    setSource(type, explore === JSON.stringify(source.v) ? values : manualValuesFromPattern(patternFromState(data)));
  };

  return (
    // scrolling the panel should not zoom the pattern
    <div className='pattern-panel' onWheel={(e) => e.stopPropagation()}>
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
        <ExplorePanel values={source.v} onChange={(v) => setSource(SourceType.Explore, v)} />
      ) : (
        <ManualPanel values={source.v} onChange={(v) => setSource(SourceType.Manual, v)} />
      )}
    </div>
  );
};
