import { useState } from 'react';
import type { FormEvent } from 'react';
import { Confirmar, Modal } from '../../components/Modal';
import { IconeLixeira } from '../../components/Icones';
import { ehDataISOValida, intervaloValido, sugestaoDeHorario } from '../../lib/datas';
import { useDados } from '../../lib/dados';
import type { Compromisso, DataISO, Horario } from '../../lib/tipos';

interface Props {
  /** Compromisso existente (edição) ou valores iniciais (criação). */
  compromisso?: Compromisso;
  dataInicial: DataISO;
  inicioInicial?: Horario;
  fimInicial?: Horario;
  aoFechar: () => void;
}

export function FormCompromisso({ compromisso, dataInicial, inicioInicial, fimInicial, aoFechar }: Props) {
  const { criarCompromisso, editarCompromisso, excluirCompromisso } = useDados();
  const sugestao = sugestaoDeHorario();
  const [titulo, setTitulo] = useState(compromisso?.titulo ?? '');
  const [data, setData] = useState(compromisso?.data ?? dataInicial);
  const [inicio, setInicio] = useState(compromisso?.inicio ?? inicioInicial ?? sugestao.inicio);
  const [fim, setFim] = useState(compromisso?.fim ?? fimInicial ?? sugestao.fim);
  const [observacao, setObservacao] = useState(compromisso?.observacao ?? '');
  const [tentou, setTentou] = useState(false);
  const [confirmando, setConfirmando] = useState(false);

  const erroTitulo = titulo.trim() === '' ? 'Dê um título ao compromisso.' : '';
  const erroData = !ehDataISOValida(data) ? 'Escolha uma data.' : '';
  const erroHorario = !intervaloValido(inicio, fim) ? 'O horário de fim precisa ser depois do início.' : '';
  const valido = !erroTitulo && !erroData && !erroHorario;

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    setTentou(true);
    if (!valido) return;
    const valores = {
      titulo: titulo.trim(),
      data,
      inicio,
      fim,
      observacao: observacao.trim() || undefined,
    };
    if (compromisso) editarCompromisso(compromisso.id, valores);
    else criarCompromisso(valores);
    aoFechar();
  };

  if (confirmando && compromisso) {
    return (
      <Confirmar
        titulo="Excluir compromisso?"
        mensagem={<>“{compromisso.titulo}” será removido da agenda.</>}
        aoCancelar={() => setConfirmando(false)}
        aoConfirmar={() => {
          excluirCompromisso(compromisso.id);
          aoFechar();
        }}
      />
    );
  }

  return (
    <Modal
      titulo={compromisso ? 'Editar compromisso' : 'Novo compromisso'}
      aoFechar={aoFechar}
      rodape={
        <>
          {compromisso && (
            <button
              type="button"
              className="botao botao--fantasma botao--excluir"
              onClick={() => setConfirmando(true)}
            >
              <IconeLixeira tamanho={20} /> Excluir
            </button>
          )}
          <button type="button" className="botao botao--secundario" onClick={aoFechar}>
            Cancelar
          </button>
          <button type="submit" form="form-compromisso" className="botao botao--primario">
            Salvar
          </button>
        </>
      }
    >
      <form id="form-compromisso" className="formulario" onSubmit={enviar} noValidate>
        <label className="campo">
          <span className="campo__rotulo">Título</span>
          <input
            type="text"
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            placeholder="Ex.: Consulta no dentista"
            maxLength={120}
            aria-invalid={tentou && !!erroTitulo}
            enterKeyHint="next"
          />
          {tentou && erroTitulo && <span className="campo__erro">{erroTitulo}</span>}
        </label>

        <label className="campo">
          <span className="campo__rotulo">Data</span>
          <input
            type="date"
            value={data}
            onChange={(e) => setData(e.target.value)}
            aria-invalid={tentou && !!erroData}
          />
          {tentou && erroData && <span className="campo__erro">{erroData}</span>}
        </label>

        <div className="campos-lado">
          <label className="campo">
            <span className="campo__rotulo">Início</span>
            <input
              type="time"
              value={inicio}
              onChange={(e) => setInicio(e.target.value)}
              aria-invalid={tentou && !!erroHorario}
            />
          </label>
          <label className="campo">
            <span className="campo__rotulo">Fim</span>
            <input
              type="time"
              value={fim}
              onChange={(e) => setFim(e.target.value)}
              aria-invalid={tentou && !!erroHorario}
            />
          </label>
        </div>
        {tentou && erroHorario && <span className="campo__erro">{erroHorario}</span>}

        <label className="campo">
          <span className="campo__rotulo">
            Observação <span className="campo__opcional">(opcional)</span>
          </span>
          <textarea
            value={observacao}
            onChange={(e) => setObservacao(e.target.value)}
            rows={3}
            maxLength={1000}
            placeholder="Endereço, o que levar…"
          />
        </label>
      </form>
    </Modal>
  );
}
