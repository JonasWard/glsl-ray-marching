import { StateDataType } from 'url-safe-bitpacking';
import React, { useRef, useState } from 'react';
import { AiOutlineBgColors } from 'react-icons/ai';
import { MdGrid4X4, MdOutlineFitScreen, MdOutlineLayers, MdWaves } from 'react-icons/md';
import { AttributeNames } from '../../modelDefinition/enums/attributeNames';
import { findClosestBands, findClosestLayers, findClosestTiling } from '../../pattern/closest';
import { bandsOffsetNames, layerOffsetNames, patternFromState, tilingOffsetNames } from '../../pattern/fromState';
import { bandsLoops, getBandsLoop, getLayerLoop, getTilingLoop } from '../../pattern/loops';
import { bandsToValues, layersToValues, tilingToValues } from '../../pattern/toState';
import { BandsByHand } from './BandsByHand';
import { BottomDrawer } from './BottomDrawer';
import { CanvasSection } from './CanvasSection';
import { ColorsSection } from './ColorsSection';
import { HardEdgesSwitch } from './HardEdgesSwitch';
import { LayersByHand } from './LayersByHand';
import { Section, SideLayout } from './SideLayout';
import { SourceMemory, SourceSection } from './SourceSection';
import { TilingByHand } from './TilingByHand';
import { useIsNarrow } from './useIsNarrow';
import './panels.css';

type ISettingsProps = {
  data: StateDataType;
  setData: (data: StateDataType) => void;
  onDownload: () => void;
};

export const Settings: React.FC<ISettingsProps> = ({ data, setData, onDownload }) => {
  const [currentTitle, setCurrentTitle] = useState('Pattern');
  const [isOpen, setIsOpen] = useState(true);
  // just enough for the explore slider
  const [drawerHeight, setDrawerHeight] = useState(150);
  const isNarrow = useIsNarrow();
  // lives here, because a section is removed when it closes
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
          findClosest={(loop, last) => findClosestLayers(getLayerLoop(loop), patternFromState(data).layers, last)}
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
          findClosest={(loop, last) => findClosestTiling(getTilingLoop(loop), patternFromState(data).tiling!, last)}
          ByHand={TilingByHand}
          switchLabel='Repeat the pattern in tiles'
        />
      ),
    },
    {
      title: 'Bands',
      icon: <MdWaves size={22} />,
      content: () => (
        <>
          <SourceSection
            {...shared}
            key='Bands'
            attribute={AttributeNames.Bands}
            memory={memory.Bands}
            getLoop={getBandsLoop}
            offsetNames={bandsOffsetNames}
            startLoop={bandsLoops.length - 1}
            startPosition={30}
            getManualValues={() => bandsToValues(patternFromState(data).bands!)}
            findClosest={(loop, last) => findClosestBands(getBandsLoop(loop), patternFromState(data).bands!, last)}
            ByHand={BandsByHand}
            switchLabel='Turn the pattern into bands'
          />
          <div className='settings-group'>
            <HardEdgesSwitch {...shared} />
          </div>
        </>
      ),
    },
    { title: 'Colours', icon: <AiOutlineBgColors size={22} />, content: () => <ColorsSection {...shared} /> },
    { title: 'Canvas', icon: <MdOutlineFitScreen size={22} />, content: () => <CanvasSection {...shared} /> },
  ];
  const current = sections.find(({ title }) => title === currentTitle)!;
  const open = (title: string) => {
    setCurrentTitle(title);
    setIsOpen(true);
  };

  const layout = { sections, current, isOpen, onOpen: open, onClose: () => setIsOpen(false), onDownload };

  return isNarrow ? <BottomDrawer {...layout} height={drawerHeight} setHeight={setDrawerHeight} /> : <SideLayout {...layout} />;
};
