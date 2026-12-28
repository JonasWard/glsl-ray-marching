import { InputNumber, Slider } from 'antd';
import React from 'react';

type ILabeledSliderProps = {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  /** decimals of the value */
  precision?: number;
  logarithmic?: boolean;
  withInput?: boolean;
};

export const LabeledSlider: React.FC<ILabeledSliderProps> = ({ label, value, onChange, min = 0, max = 1, precision = 3, logarithmic, withInput }) => (
  <div className={`labeled-slider${withInput ? ' with-input' : ''}`}>
    <span>{label}</span>
    <Slider
      // passed on to the handle, but missing in the types of antd
      {...{ ariaLabelForHandle: label }}
      min={logarithmic ? Math.log10(min) : min}
      max={logarithmic ? Math.log10(max) : max}
      step={logarithmic ? 0.01 : 10 ** -precision}
      value={logarithmic ? Math.log10(value) : value}
      onChange={(v) => onChange(logarithmic ? 10 ** v : v)}
      tooltip={{ open: false }}
    />
    {withInput ? (
      <InputNumber
        aria-label={`${label} value`}
        style={{ width: '100%' }}
        size='small'
        min={min}
        max={max}
        step={10 ** -Math.min(precision, 2)}
        precision={precision}
        value={value}
        onChange={(v) => v !== null && onChange(v)}
      />
    ) : null}
  </div>
);
