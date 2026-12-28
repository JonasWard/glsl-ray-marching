import { Button } from 'antd';
import React, { KeyboardEvent, PointerEvent, useMemo, useRef, useState } from 'react';
import { MdFileDownload } from 'react-icons/md';
import { ILayoutProps } from './SideLayout';

/** has to match the height of .drawer-header */
const HEADER_HEIGHT = 74;
/** share of the window the whole drawer can take */
const MAX_SHARE = 0.85;
/** the drawer collapses when it is let go with less room than this for its content */
const COLLAPSE_BELOW = 60;
/** a finger has to move this far before it is a drag and no longer a tap */
const DRAG_THRESHOLD = 6;
const KEY_STEP = 40;

const clampHeight = (height: number) => Math.min(Math.max(height, 0), window.innerHeight * MAX_SHARE - HEADER_HEIGHT);

type IBottomDrawerProps = ILayoutProps & {
  /** of the content, in pixels. Is kept while the drawer is collapsed */
  height: number;
  setHeight: (height: number) => void;
};

/** All sections in one drawer at the bottom, for phones */
export const BottomDrawer: React.FC<IBottomDrawerProps> = ({ sections, current, isOpen, onOpen, onClose, onDownload, height, setHeight }) => {
  // only set during a drag
  const [dragHeight, setDragHeight] = useState<number>();
  const drag = useRef<{ pointerId: number; startY: number; startHeight: number; isDragging: boolean }>();
  const wasDragged = useRef(false);

  // dragging only changes the height, the content does not have to render again for that
  const content = useMemo(() => current.content(), [current]);
  const shownHeight = dragHeight ?? (isOpen ? clampHeight(height) : 0);

  const settle = (newHeight: number) => {
    if (newHeight < COLLAPSE_BELOW) return onClose();
    setHeight(newHeight);
    if (!isOpen) onOpen(current.title);
  };

  const onPointerDown = (e: PointerEvent) => {
    wasDragged.current = false;
    if (e.isPrimary && e.button === 0) drag.current = { pointerId: e.pointerId, startY: e.clientY, startHeight: shownHeight, isDragging: false };
  };

  const getDragHeight = (e: PointerEvent) => clampHeight(drag.current!.startHeight + drag.current!.startY - e.clientY);

  const onPointerMove = (e: PointerEvent) => {
    if (drag.current?.pointerId !== e.pointerId) return;
    if (!drag.current.isDragging) {
      if (Math.abs(e.clientY - drag.current.startY) < DRAG_THRESHOLD) return;
      drag.current.isDragging = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    setDragHeight(getDragHeight(e));
  };

  const onPointerEnd = (e: PointerEvent) => {
    if (drag.current?.pointerId !== e.pointerId) return;
    if (drag.current.isDragging) {
      wasDragged.current = true;
      settle(e.type === 'pointercancel' ? shownHeight : getDragHeight(e));
      setDragHeight(undefined);
    }
    drag.current = undefined;
  };

  const toggle = () => (isOpen ? onClose() : onOpen(current.title));

  const onKeyDown = (e: KeyboardEvent) => {
    const step = { ArrowUp: KEY_STEP, ArrowDown: -KEY_STEP }[e.key];
    if (step) settle(clampHeight(Math.max(shownHeight, step > 0 ? COLLAPSE_BELOW : 0) + step));
    else if (e.key === 'Enter' || e.key === ' ') toggle();
    else return;
    e.preventDefault();
  };

  return (
    // scrolling the settings should not zoom the pattern
    <section className='drawer' aria-label='Settings' onWheel={(e) => e.stopPropagation()}>
      <div
        className='drawer-header'
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onClickCapture={(e) => {
          // letting go of a drag on top of a button is not a tap on that button
          if (wasDragged.current) e.stopPropagation();
          wasDragged.current = false;
        }}
      >
        <div
          className='drawer-handle'
          role='separator'
          aria-orientation='horizontal'
          aria-label='Height of the settings'
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round((shownHeight / clampHeight(Infinity)) * 100)}
          tabIndex={0}
          onClick={toggle}
          onKeyDown={onKeyDown}
        />
        <nav className='drawer-tabs' aria-label='Sections'>
          {sections.map(({ title, icon }) => {
            const isActive = isOpen && title === current.title;
            return (
              <Button
                key={title}
                type={isActive ? 'primary' : 'text'}
                aria-label={title}
                aria-expanded={isActive}
                icon={icon}
                onClick={() => (isActive ? onClose() : onOpen(title))}
              />
            );
          })}
          <Button className='drawer-download' type='text' aria-label='Download image' icon={<MdFileDownload size={22} />} onClick={onDownload} />
        </nav>
      </div>
      {shownHeight > 0 ? (
        <div key={current.title} className='drawer-content settings' style={{ height: shownHeight }}>
          {content}
        </div>
      ) : null}
    </section>
  );
};
