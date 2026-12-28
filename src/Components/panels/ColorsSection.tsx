import { Button } from 'antd';
import { StateDataType } from 'url-safe-bitpacking';
import React from 'react';
import { MdClose } from 'react-icons/md';
import { AttributeNames } from '../../modelDefinition/enums/attributeNames';
import { getValues, setValues } from '../../modelDefinition/stateValues';
import { colorPresets } from '../../pattern/colorPresets';
import { Color, MAX_COLORS } from '../../pattern/types';
import { useData } from '../../state';
import { ColorPicker } from '../parametrics/ColorPicker';

const MIN_COLORS = 2;

const toValues = (colors: Color[]) => colors.map(([R, G, B]) => ({ [AttributeNames.R]: R, [AttributeNames.G]: G, [AttributeNames.B]: B }));
const toGradient = (colors: Color[]) => `linear-gradient(to right, ${colors.map((color) => `rgb(${color.join(' ')})`).join(', ')})`;

type IColorsSectionProps = {
  data: StateDataType;
  setData: (data: StateDataType) => void;
};

export const ColorsSection: React.FC<IColorsSectionProps> = ({ data, setData }) => {
  const updateEntry = useData((s) => s.updateDataEntry);
  const section = data[AttributeNames.Shmuck] as any;
  const colors: any[] = getValues(section[AttributeNames.ColorCount]).v;

  const setColors = (v: any[]) => setData(setValues(data, { [AttributeNames.Shmuck]: { [AttributeNames.ColorCount]: { s: v.length, v } } }));

  return (
    <>
      <div className='color-presets'>
        {colorPresets.map((preset) => (
          <button key={preset.name} type='button' onClick={() => setColors(toValues(preset.colors))}>
            <span style={{ backgroundImage: toGradient(preset.colors) }} />
            {preset.name}
          </button>
        ))}
      </div>
      <Button block style={{ marginBottom: 8 }} onClick={() => setColors([...colors].reverse())}>
        Reverse the colours
      </Button>
      <div className='color-list'>
        {section[AttributeNames.ColorCount].v.map((color: any, i: number) => (
          <div key={i} className='settings-row' style={{ margin: 0 }}>
            <ColorPicker label={`Colour ${i + 1}`} v={color} updateEntry={updateEntry} />
            <Button
              type='text'
              size='small'
              aria-label={`Remove colour ${i + 1}`}
              disabled={colors.length <= MIN_COLORS}
              icon={<MdClose size={16} />}
              onClick={() => setColors(colors.filter((_, j) => j !== i))}
            />
          </div>
        ))}
      </div>
      <Button block style={{ marginTop: 8 }} disabled={colors.length >= MAX_COLORS} onClick={() => setColors([...colors, colors[colors.length - 1]])}>
        Add a colour
      </Button>
    </>
  );
};
