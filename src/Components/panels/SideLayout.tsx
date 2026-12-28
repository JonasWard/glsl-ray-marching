import { Button } from 'antd';
import React, { ReactNode } from 'react';
import { MdFileDownload } from 'react-icons/md';
import { SidePanel } from './SidePanel';

export type Section = { title: string; icon: ReactNode; content: () => ReactNode };

export type ILayoutProps = {
  sections: Section[];
  /** the section that is open, or was the last time */
  current: Section;
  isOpen: boolean;
  onOpen: (title: string) => void;
  onClose: () => void;
  onDownload: () => void;
};

/** A column with icons on the left, the open section next to it */
export const SideLayout: React.FC<ILayoutProps> = ({ sections, current, isOpen, onOpen, onClose, onDownload }) => (
  <>
    <nav className='side-column' aria-label='Settings'>
      {sections.map(({ title, icon }) => {
        const isActive = isOpen && title === current.title;
        return (
          <Button
            key={title}
            type={isActive ? 'primary' : 'default'}
            aria-label={title}
            aria-expanded={isActive}
            title={title}
            icon={icon}
            onClick={() => (isActive ? onClose() : onOpen(title))}
          />
        );
      })}
      <Button aria-label='Download image' title='Download image' icon={<MdFileDownload size={22} />} onClick={onDownload} />
    </nav>
    {isOpen ? (
      <SidePanel title={current.title} onClose={onClose}>
        {current.content()}
      </SidePanel>
    ) : null}
  </>
);
