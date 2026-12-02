import { useEffect, useState } from 'react';

/** Data/hora atual, atualizada a cada minuto (para destacar "hoje" e a linha do horário). */
export function useAgora(): Date {
  const [agora, setAgora] = useState(() => new Date());
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const agendar = () => {
      const ms = 60_000 - (Date.now() % 60_000) + 50;
      timer = setTimeout(() => {
        setAgora(new Date());
        agendar();
      }, ms);
    };
    agendar();
    const aoVoltar = () => document.visibilityState === 'visible' && setAgora(new Date());
    document.addEventListener('visibilitychange', aoVoltar);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', aoVoltar);
    };
  }, []);
  return agora;
}
