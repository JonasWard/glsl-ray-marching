import { useEffect, useState } from 'react';

const query = window.matchMedia('(max-width: 600px)');

/** Whether the window is as narrow as a phone that is held upright */
export const useIsNarrow = (): boolean => {
  const [isNarrow, setIsNarrow] = useState(query.matches);

  useEffect(() => {
    const onChange = () => setIsNarrow(query.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  return isNarrow;
};
