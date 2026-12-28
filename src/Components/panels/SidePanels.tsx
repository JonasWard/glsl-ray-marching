import { Button } from 'antd';
import { StateDataType } from 'url-safe-bitpacking';
import React, { ReactNode, useRef, useState } from 'react';
import { AiOutlineBgColors } from 'react-icons/ai';
import { MdFileDownload, MdGrid4X4, MdOutlineFitScreen, MdOutlineLayers, MdWaves } from 'react-icons/md';
import { AttributeNames } from '../../modelDefinition/enums/attributeNames';
import { bandsOffsetNames, layerOffsetNames, patternFromState, tilingOffsetNames } from '../../pattern/fromState';
import { getBandsLoop, getLayerLoop, getTilingLoop } from '../../pattern/loops';
import { bandsToValues, layersToValues, tilingToValues } from '../../pattern/toState';
import { BandsByHand } from './BandsByHand';
import { CanvasSection } from './CanvasSection';
import { ColorsSection } from './ColorsSection';
import { LayersByHand } from './LayersByHand';
import { SidePanel } from './SidePanel';
import { SourceMemory, SourceSection } from './SourceSection';
import { TilingByHand } from './TilingByHand';
import './panels.css';

type ISidePanelsProps = {
  data: StateDataType;
  setData: (data: StateDataType) => void;
  onDownload: () => void;
};

type Section = { title: string; icon: ReactNode; content: () => ReactNode };

export const SidePanels: React.FC<ISidePanelsProps> = ({ data, setData, onDownload }) => {
  const [openTitle, setOpenTitle] = useState<string | undefined>('Pattern');
  // lives here, because a section is removed when its panel closes
  const memory = useRef<{ [title: string]: SourceMemory }>({ Pattern: {}, Tiling: {}, Bands: {} }).current;
  const shared = { data, setData };

  const sections: Section[] = [
    {
      title: 'Pattern',
      icon: <MdOutlineLayers size={22} />,
      content: () => (
        <SourceSection
          {...shared}
          key='Pattern'
          attribute={AttributeNames.Source}
          memory={memory.Pattern}
          getLoop={getLayerLoop}
          offsetNames={layerOffsetNames}
          startPosition={25}
          getManualValues={() => layersToValues(patternFromState(data))}
          ByHand={LayersByHand}
        />
      ),
    },
    {
      title: 'Tiling',
      icon: <MdGrid4X4 size={22} />,
      content: () => (
        <SourceSection
          {...shared}
          key='Tiling'
          attribute={AttributeNames.Tiling}
          memory={memory.Tiling}
          getLoop={getTilingLoop}
          offsetNames={tilingOffsetNames}
          startPosition={36}
          getManualValues={() => tilingToValues(patternFromState(data).tiling!)}
          ByHand={TilingByHand}
          switchLabel='Repeat the pattern in tiles'
        />
      ),
    },
    {
      title: 'Bands',
      icon: <MdWaves size={22} />,
      content: () => (
        <SourceSection
          {...shared}
          key='Bands'
          attribute={AttributeNames.Bands}
          memory={memory.Bands}
          getLoop={getBandsLoop}
          offsetNames={bandsOffsetNames}
          startPosition={30}
          getManualValues={() => bandsToValues(patternFromState(data).bands!)}
          ByHand={BandsByHand}
          switchLabel='Turn the pattern into bands'
        />
      ),
    },
    { title: 'Colours', icon: <AiOutlineBgColors size={22} />, content: () => <ColorsSection {...shared} /> },
    { title: 'Canvas', icon: <MdOutlineFitScreen size={22} />, content: () => <CanvasSection {...shared} /> },
  ];
  const open = sections.find(({ title }) => title === openTitle);

  return (
    <>
      <nav className='side-column' aria-label='Settings'>
        {sections.map(({ title, icon }) => (
          <Button
            key={title}
            type={title === openTitle ? 'primary' : 'default'}
            aria-label={title}
            aria-expanded={title === openTitle}
            title={title}
            icon={icon}
            onClick={() => setOpenTitle(title === openTitle ? undefined : title)}
          />
        ))}
        <Button aria-label='Download image' title='Download image' icon={<MdFileDownload size={22} />} onClick={onDownload} />
      </nav>
      {open ? (
        <SidePanel title={open.title} onClose={() => setOpenTitle(undefined)}>
          {open.content()}
        </SidePanel>
      ) : null}
    </>
  );
};
