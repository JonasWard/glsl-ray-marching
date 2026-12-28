import { Switch } from 'antd';
import { StateDataType } from 'url-safe-bitpacking';
import React from 'react';
import { AttributeNames } from '../../modelDefinition/enums/attributeNames';
import { setValues } from '../../modelDefinition/stateValues';

type IHardEdgesSwitchProps = {
  data: StateDataType;
  setData: (data: StateDataType) => void;
};

/** Is stored with the colors, but like the bands it changes how the result is turned into color */
export const HardEdgesSwitch: React.FC<IHardEdgesSwitchProps> = ({ data, setData }) => (
  <label className='settings-row'>
    Hard edges between colours
    <Switch
      checked={(data[AttributeNames.Shmuck] as any)[AttributeNames.DiscreteGradient].value}
      onChange={(v) => setData(setValues(data, { [AttributeNames.Shmuck]: { [AttributeNames.DiscreteGradient]: v } }))}
    />
  </label>
);
