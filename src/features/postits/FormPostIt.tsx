import { useState } from 'react';
import type { FormEvent } from 'react';
import { Confirmar, Modal } from '../../components/Modal';
import { IconeLixeira } from '../../components/Icones';
import { CORES_POSTIT, corDoPostIt } from '../../lib/postits';
import type { CorPostIt, PostIt } from '../../lib/tipos';

export interface ValoresPostIt {
  texto: string;
  cor: CorPostIt;
  fixado: boolean;
}

interface Props {
  postit?: PostIt;
  aoSalvar: (v: ValoresPostIt) => void;
  aoExcluir?: () => void;
  aoFechar: () => void;
}

export function FormPostIt({ postit, aoSalvar, aoExcluir, aoFechar }: Props) {
  const [texto, setTexto] = useState(postit?.texto ?? '');
  const [cor, setCor] = useState<CorPostIt>(postit?.cor ?? 'amarelo');
  const [fixado, setFixado] = useState(postit?.fixado ?? false);
  const [tentou, setTentou] = useState(false);
  const [confirmando, setConfirmando] = useState(false);
  const erro = texto.trim() === '' ? 'Escreva alguma coisa no post-it.' : '';

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    setTentou(true);
    if (erro) return;
    aoSalvar({ texto: texto.trim(), cor, fixado });
    aoFechar();
  };

  if (confirmando && aoExcluir) {
    return (
      <Confirmar
        titulo="Excluir post-it?"
        mensagem="Este post-it será removido do quadro."
        aoCancelar={() => setConfirmando(false)}
        aoConfirmar={() => {
          aoExcluir();
          aoFechar();
        }}
      />
    );
  }

  return (
    <Modal
      titulo={postit ? 'Editar post-it' : 'Novo post-it'}
      aoFechar={aoFechar}
      rodape={
        <>
          {aoExcluir && (
            <button type="button" className="botao botao--fantasma botao--excluir" onClick={() => setConfirmando(true)}>
              <IconeLixeira tamanho={20} /> Excluir
            </button>
          )}
          <button type="button" className="botao botao--secundario" onClick={aoFechar}>
            Cancelar
          </button>
          <button type="submit" form="form-postit" className="botao botao--primario">
            Salvar
          </button>
        </>
      }
    >
      <form id="form-postit" className="formulario" onSubmit={enviar} noValidate>
        <label className="campo">
          <span className="campo__rotulo">Texto</span>
          <textarea
            className="postit-previa"
            style={{ background: corDoPostIt(cor) }}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            rows={5}
            maxLength={300}
            placeholder="Uma nota rápida…"
            aria-invalid={tentou && !!erro}
          />
          <span className="campo__contador" aria-live="polite">
            {texto.length}/300
          </span>
          {tentou && erro && <span className="campo__erro">{erro}</span>}
        </label>

        <fieldset className="campo campo--sem-borda">
          <legend className="campo__rotulo">Cor</legend>
          <div className="cores">
            {CORES_POSTIT.map((c) => (
              <label key={c.id} className="cor" title={c.nome}>
                <input type="radio" name="cor-postit" value={c.id} checked={cor === c.id} onChange={() => setCor(c.id)} />
                <span className="cor__amostra" style={{ background: c.fundo }} aria-hidden="true" />
                <span className="visualmente-oculto">{c.nome}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <label className="interruptor">
          <input type="checkbox" checked={fixado} onChange={(e) => setFixado(e.target.checked)} />
          <span className="interruptor__trilho" aria-hidden="true" />
          <span>
            <strong>Fixar na página Hoje</strong>
            <span className="interruptor__ajuda">Aparece no resumo do dia.</span>
          </span>
        </label>
      </form>
    </Modal>
  );
}
