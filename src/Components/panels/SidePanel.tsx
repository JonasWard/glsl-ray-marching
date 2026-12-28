import { Button } from 'antd';
import React, { ReactNode } from 'react';
import { MdClose } from 'react-icons/md';

type ISidePanelProps = {
  title: string;
  onClose: () => void;
  children: ReactNode;
};

export const SidePanel: React.FC<ISidePanelProps> = ({ title, onClose, children }) => (
  // scrolling the panel should not zoom the pattern
  <section className='side-panel settings' aria-label={title} onWheel={(e) => e.stopPropagation()}>
    <div className='side-panel-title'>
      <h2>{title}</h2>
      <Button type='text' aria-label={`Close ${title.toLowerCase()}`} icon={<MdClose size={20} />} onClick={onClose} />
    </div>
    {children}
  </section>
);
