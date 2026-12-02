import { useState } from 'react';
import type { FormEvent } from 'react';
import { Confirmar, Modal } from '../../components/Modal';
import { IconeLixeira } from '../../components/Icones';
import { useDados } from '../../lib/dados';
import type { Prioridade, Tarefa } from '../../lib/tipos';
import { SeletorPrioridade } from './SeletorPrioridade';

export function FormTarefa({ tarefa, aoFechar }: { tarefa: Tarefa; aoFechar: () => void }) {
  const { editarTarefa, excluirTarefa } = useDados();
  const [titulo, setTitulo] = useState(tarefa.titulo);
  const [prioridade, setPrioridade] = useState<Prioridade>(tarefa.prioridade);
  const [data, setData] = useState(tarefa.data ?? '');
  const [tentou, setTentou] = useState(false);
  const [confirmando, setConfirmando] = useState(false);
  const erro = titulo.trim() === '' ? 'Escreva o que precisa ser feito.' : '';

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    setTentou(true);
    if (erro) return;
    editarTarefa(tarefa.id, { titulo: titulo.trim(), prioridade, data: data || undefined });
    aoFechar();
  };

  if (confirmando) {
    return (
      <Confirmar
        titulo="Excluir tarefa?"
        mensagem={<>“{tarefa.titulo}” será removida da lista.</>}
        aoCancelar={() => setConfirmando(false)}
        aoConfirmar={() => {
          excluirTarefa(tarefa.id);
          aoFechar();
        }}
      />
    );
  }

  return (
    <Modal
      titulo="Editar tarefa"
      aoFechar={aoFechar}
      rodape={
        <>
          <button type="button" className="botao botao--fantasma botao--excluir" onClick={() => setConfirmando(true)}>
            <IconeLixeira tamanho={20} /> Excluir
          </button>
          <button type="button" className="botao botao--secundario" onClick={aoFechar}>
            Cancelar
          </button>
          <button type="submit" form="form-tarefa" className="botao botao--primario">
            Salvar
          </button>
        </>
      }
    >
      <form id="form-tarefa" className="formulario" onSubmit={enviar} noValidate>
        <label className="campo">
          <span className="campo__rotulo">Tarefa</span>
          <input
            type="text"
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            maxLength={200}
            aria-invalid={tentou && !!erro}
          />
          {tentou && erro && <span className="campo__erro">{erro}</span>}
        </label>
        <div className="campo">
          <span className="campo__rotulo">Prioridade</span>
          <SeletorPrioridade valor={prioridade} aoMudar={setPrioridade} nome="prioridade-edicao" />
        </div>
        <div className="campo">
          <label className="campo__rotulo" htmlFor="data-tarefa">
            Data <span className="campo__opcional">(opcional)</span>
          </label>
          <div className="campo-com-acao">
            <input id="data-tarefa" type="date" value={data} onChange={(e) => setData(e.target.value)} />
            {data && (
              <button type="button" className="botao botao--fantasma botao--pequeno" onClick={() => setData('')}>
                Remover
              </button>
            )}
          </div>
        </div>
      </form>
    </Modal>
  );
}
