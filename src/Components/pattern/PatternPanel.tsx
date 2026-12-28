import { StateDataType } from 'url-safe-bitpacking';
import React from 'react';
import { AttributeNames } from '../../modelDefinition/enums/attributeNames';
import { getValues, setValues } from '../../modelDefinition/stateValues';
import { SourceType } from '../../modelDefinition/types/version1';
import { ExplorePanel } from './ExplorePanel';
import './pattern-panel.css';

type IPatternPanelProps = {
  data: StateDataType;
  setData: (data: StateDataType) => void;
};

export const PatternPanel: React.FC<IPatternPanelProps> = ({ data, setData }) => {
  const source = getValues(data[AttributeNames.Source]);
  const setSource = (s: SourceType, v: any) => setData(setValues(data, { [AttributeNames.Source]: { s, v } }));

  if (source.s !== SourceType.Explore) return null;

  return (
    // scrolling the panel should not zoom the pattern
    <div className='pattern-panel' onWheel={(e) => e.stopPropagation()}>
      <ExplorePanel values={source.v} onChange={(v) => setSource(SourceType.Explore, v)} />
    </div>
  );
};
