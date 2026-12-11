import { useEffect, useState } from 'react';
import type { ArmaServicio } from '../context/ArmasContext';

export function useKioskPreloader(armas: ArmaServicio[]) {
  const [loadedCount] = useState<number>(0);
  const [totalCount] = useState<number>(0);
  const [isComplete, setIsComplete] = useState<boolean>(true);

  useEffect(() => {
    if (!armas || armas.length === 0) return;

    // Solo precargar ligeramente las portadas principales de las tarjetas visibles
    // usando Image() estándar con bajo impacto en CPU/RAM
    const primaryUrls = armas
      .map((a) => a.imagenPrincipal || a.escudo?.imagen)
      .filter((u): u is string => Boolean(u && !u.startsWith('data:')));

    let idx = 0;
    const loadNextIdle = () => {
      if (idx >= primaryUrls.length) return;
      const url = primaryUrls[idx++];
      const img = new Image();
      img.src = url;
      img.onload = () => {
        if ('requestIdleCallback' in window) {
          (window as any).requestIdleCallback(loadNextIdle, { timeout: 1000 });
        } else {
          setTimeout(loadNextIdle, 100);
        }
      };
      img.onerror = () => {
        setTimeout(loadNextIdle, 50);
      };
    };

    if ('requestIdleCallback' in window) {
      (window as any).requestIdleCallback(loadNextIdle, { timeout: 2000 });
    } else {
      setTimeout(loadNextIdle, 500);
    }
    
    setIsComplete(true);
  }, [armas]);

  return { loadedCount, totalCount, isComplete };
}
