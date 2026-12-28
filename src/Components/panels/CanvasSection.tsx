import { Switch } from 'antd';
import { StateDataType } from 'url-safe-bitpacking';
import React from 'react';
import { AttributeNames } from '../../modelDefinition/enums/attributeNames';
import { getValues, setValues } from '../../modelDefinition/stateValues';
import { MAX_CANVAS_SIZE } from '../../modelDefinition/types/version2';
import { LabeledSlider } from './LabeledSlider';

type ICanvasSectionProps = {
  data: StateDataType;
  setData: (data: StateDataType) => void;
};

export const CanvasSection: React.FC<ICanvasSectionProps> = ({ data, setData }) => {
  const viewport = getValues(data[AttributeNames.Viewport]);
  const { s: isFullScreen, v: size } = viewport[AttributeNames.CanvasFullScreen];
  const view = viewport[AttributeNames.MousePosition];
  const origin = viewport[AttributeNames.WorldOrigin];

  const setViewport = (name: AttributeNames, v: any) => setData(setValues(data, { [AttributeNames.Viewport]: { [name]: v } }));

  return (
    <>
      <label className='side-panel-row'>
        Fill the window
        <Switch checked={isFullScreen} onChange={(s) => setViewport(AttributeNames.CanvasFullScreen, { s })} />
      </label>
      {isFullScreen
        ? null
        : [
            [AttributeNames.CanvasWidth, 'Width'],
            [AttributeNames.CanvasHeight, 'Height'],
          ].map(([name, label]) => (
            <LabeledSlider
              key={name}
              label={label}
              withInput
              min={1}
              max={MAX_CANVAS_SIZE}
              precision={0}
              value={size[name]}
              onChange={(v) => setViewport(AttributeNames.CanvasFullScreen, { s: false, v: { [name]: v } })}
            />
          ))}
      <div className='side-panel-group'>
        <LabeledSlider
          label='Zoom out'
          withInput
          logarithmic
          min={0.001}
          max={1000}
          value={view[AttributeNames.ZoomLevel]}
          onChange={(v) => setViewport(AttributeNames.MousePosition, { [AttributeNames.ZoomLevel]: v })}
        />
        <LabeledSlider
          label='Rotation'
          withInput
          max={360}
          precision={1}
          value={view[AttributeNames.Rotation]}
          onChange={(v) => setViewport(AttributeNames.MousePosition, { [AttributeNames.Rotation]: v })}
        />
      </div>
      <details>
        <summary>Origin</summary>
        {[AttributeNames.X, AttributeNames.Y, AttributeNames.Z].map((name) => (
          <LabeledSlider
            key={name}
            label={name}
            withInput
            min={-500}
            max={500}
            value={origin[name]}
            onChange={(v) => setViewport(AttributeNames.WorldOrigin, { [name]: v })}
          />
        ))}
      </details>
    </>
  );
};
