import { useEffect, useId, useRef } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { IconeFechar } from './Icones';

interface Props {
  titulo: string;
  aoFechar: () => void;
  children: ReactNode;
  rodape?: ReactNode;
}

/** Janela sobreposta: folha inferior no celular, caixa centralizada no computador. */
export function Modal({ titulo, aoFechar, children, rodape }: Props) {
  const idTitulo = useId();
  const caixa = useRef<HTMLDivElement>(null);
  const fecharRef = useRef(aoFechar);
  fecharRef.current = aoFechar;

  useEffect(() => {
    const anterior = document.activeElement as HTMLElement | null;
    const primeiroCampo = caixa.current?.querySelector<HTMLElement>(
      'input, textarea, select, button:not(.modal__fechar)',
    );
    (primeiroCampo ?? caixa.current)?.focus();
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') fecharRef.current();
    };
    document.addEventListener('keydown', tecla);
    document.body.classList.add('sem-rolagem');
    return () => {
      document.removeEventListener('keydown', tecla);
      document.body.classList.remove('sem-rolagem');
      anterior?.focus?.();
    };
  }, []);

  return createPortal(
    <div className="modal-fundo" onMouseDown={(e) => e.target === e.currentTarget && aoFechar()}>
      <div
        ref={caixa}
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={idTitulo}
        tabIndex={-1}
      >
        <header className="modal__topo">
          <h2 id={idTitulo}>{titulo}</h2>
          <button type="button" className="botao-icone modal__fechar" onClick={aoFechar} aria-label="Fechar">
            <IconeFechar />
          </button>
        </header>
        <div className="modal__corpo">{children}</div>
        {rodape && <footer className="modal__rodape">{rodape}</footer>}
      </div>
    </div>,
    document.body,
  );
}

interface ConfirmarProps {
  titulo: string;
  mensagem: ReactNode;
  textoConfirmar?: string;
  aoConfirmar: () => void;
  aoCancelar: () => void;
}

export function Confirmar({ titulo, mensagem, textoConfirmar = 'Excluir', aoConfirmar, aoCancelar }: ConfirmarProps) {
  return (
    <Modal
      titulo={titulo}
      aoFechar={aoCancelar}
      rodape={
        <>
          <button type="button" className="botao botao--secundario" onClick={aoCancelar}>
            Cancelar
          </button>
          <button type="button" className="botao botao--primario" onClick={aoConfirmar}>
            {textoConfirmar}
          </button>
        </>
      }
    >
      <p className="texto-confirmar">{mensagem}</p>
    </Modal>
  );
}
