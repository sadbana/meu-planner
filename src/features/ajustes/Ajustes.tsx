import { useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { Modal } from '../../components/Modal';
import { IconeBaixar, IconeEnviar } from '../../components/Icones';
import { ErroDeDados } from '../../lib/armazenamento';
import {
  aplicarImportacao,
  descreverResumo,
  gerarBackup,
  lerBackup,
  nomeDoArquivo,
  resumir,
} from '../../lib/backup';
import type { ModoImportacao } from '../../lib/backup';
import { useDados } from '../../lib/dados';
import type { DadosApp } from '../../lib/tipos';

type Estado =
  | { etapa: 'inicio' }
  | { etapa: 'exportado'; nome: string; texto: string }
  | { etapa: 'revisar'; dados: DadosApp; nomeArquivo: string }
  | { etapa: 'importado'; descricao: string };

export function Ajustes({ aoFechar }: { aoFechar: () => void }) {
  const { dados, substituirTudo } = useDados();
  const [estado, setEstado] = useState<Estado>({ etapa: 'inicio' });
  const [modo, setModo] = useState<ModoImportacao>('mesclar');
  const [erro, setErro] = useState('');
  const [colado, setColado] = useState('');
  const [copiado, setCopiado] = useState(false);
  const entrada = useRef<HTMLInputElement>(null);

  const exportar = () => {
    const texto = gerarBackup(dados);
    const nome = nomeDoArquivo();
    try {
      const url = URL.createObjectURL(new Blob([texto], { type: 'application/json' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = nome;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    } catch {
      /* o texto continua disponível para copiar */
    }
    setCopiado(false);
    setEstado({ etapa: 'exportado', nome, texto });
  };

  const copiar = async (texto: string) => {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(true);
    } catch {
      setCopiado(false);
      setErro('Não foi possível copiar automaticamente. Selecione o texto e copie manualmente.');
    }
  };

  const analisar = (texto: string, nomeArquivo: string) => {
    setErro('');
    try {
      setEstado({ etapa: 'revisar', dados: lerBackup(texto), nomeArquivo });
    } catch (e) {
      setErro(e instanceof ErroDeDados ? e.message : 'Não foi possível ler este arquivo.');
    }
  };

  const aoEscolherArquivo = async (e: ChangeEvent<HTMLInputElement>) => {
    const arquivo = e.target.files?.[0];
    e.target.value = '';
    if (!arquivo) return;
    if (arquivo.size > 10 * 1024 * 1024) {
      setErro('Arquivo grande demais para ser um backup do planner.');
      return;
    }
    analisar(await arquivo.text(), arquivo.name);
  };

  const confirmarImportacao = () => {
    if (estado.etapa !== 'revisar') return;
    const resultado = aplicarImportacao(dados, estado.dados, modo);
    substituirTudo(resultado);
    setColado('');
    setEstado({ etapa: 'importado', descricao: descreverResumo(resumir(resultado)) });
  };

  return (
    <Modal titulo="Ajustes e backup" aoFechar={aoFechar}>
      <div className="ajustes">
        <p className="ajustes__nota">
          Seus dados ficam salvos <strong>só neste aparelho</strong>, neste navegador. Faça backups de vez em
          quando para não perder nada e para levar os dados para outro aparelho.
        </p>
        <p className="ajustes__resumo">Agora: {descreverResumo(resumir(dados))}.</p>

        <section className="ajustes__secao" aria-labelledby="titulo-exportar">
          <h3 id="titulo-exportar">Exportar</h3>
          <p>Gera um arquivo .json com tudo o que está no planner.</p>
          <button type="button" className="botao botao--primario" onClick={exportar}>
            <IconeBaixar tamanho={20} /> Exportar backup
          </button>
          {estado.etapa === 'exportado' && (
            <div className="ajustes__retorno" role="status">
              <p>
                Arquivo <strong>{estado.nome}</strong> gerado. Confira a pasta de downloads.
              </p>
              <details>
                <summary>O download não começou?</summary>
                <p>Copie o conteúdo abaixo e guarde num arquivo de texto ou numa nota.</p>
                <textarea className="ajustes__texto" readOnly value={estado.texto} rows={5} aria-label="Conteúdo do backup" />
                <button type="button" className="botao botao--secundario botao--pequeno" onClick={() => copiar(estado.texto)}>
                  {copiado ? 'Copiado!' : 'Copiar conteúdo'}
                </button>
              </details>
            </div>
          )}
        </section>

        <section className="ajustes__secao" aria-labelledby="titulo-importar">
          <h3 id="titulo-importar">Importar</h3>
          {estado.etapa !== 'revisar' ? (
            <>
              <p>Restaura um backup feito antes. Você vai poder revisar antes de confirmar.</p>
              <input
                ref={entrada}
                type="file"
                accept=".json,application/json"
                className="visualmente-oculto"
                onChange={aoEscolherArquivo}
                tabIndex={-1}
                aria-hidden="true"
              />
              <button type="button" className="botao botao--secundario" onClick={() => entrada.current?.click()}>
                <IconeEnviar tamanho={20} /> Escolher arquivo de backup
              </button>
              <details>
                <summary>Ou cole o conteúdo do backup</summary>
                <textarea
                  className="ajustes__texto"
                  value={colado}
                  onChange={(e) => setColado(e.target.value)}
                  rows={4}
                  aria-label="Conteúdo do backup"
                  placeholder='{"versao": 1, …}'
                />
                <button
                  type="button"
                  className="botao botao--secundario botao--pequeno"
                  disabled={!colado.trim()}
                  onClick={() => analisar(colado, 'conteúdo colado')}
                >
                  Ler conteúdo
                </button>
              </details>
            </>
          ) : (
            <div className="ajustes__revisao">
              <p>
                <strong>{estado.nomeArquivo}</strong> contém {descreverResumo(resumir(estado.dados))}.
              </p>
              <fieldset className="opcoes-importacao">
                <legend className="campo__rotulo">Como importar?</legend>
                <label className="opcao">
                  <input type="radio" name="modo" checked={modo === 'mesclar'} onChange={() => setModo('mesclar')} />
                  <span>
                    <strong>Juntar com o que já tenho</strong>
                    <span className="opcao__ajuda">
                      Mantém seus dados atuais e acrescenta os do arquivo. Se o mesmo item estiver nos dois, fica a
                      versão alterada por último.
                    </span>
                  </span>
                </label>
                <label className="opcao">
                  <input type="radio" name="modo" checked={modo === 'substituir'} onChange={() => setModo('substituir')} />
                  <span>
                    <strong>Substituir tudo</strong>
                    <span className="opcao__ajuda">
                      Apaga o que está no planner agora ({descreverResumo(resumir(dados))}) e deixa só o conteúdo do
                      arquivo.
                    </span>
                  </span>
                </label>
              </fieldset>
              <div className="ajustes__acoes">
                <button type="button" className="botao botao--secundario" onClick={() => setEstado({ etapa: 'inicio' })}>
                  Cancelar
                </button>
                <button type="button" className="botao botao--primario" onClick={confirmarImportacao}>
                  {modo === 'substituir' ? 'Substituir tudo' : 'Juntar dados'}
                </button>
              </div>
            </div>
          )}
          {estado.etapa === 'importado' && (
            <p className="ajustes__retorno" role="status">
              Backup importado. O planner agora tem {estado.descricao}.
            </p>
          )}
          {erro && (
            <p className="campo__erro" role="alert">
              {erro}
            </p>
          )}
        </section>
      </div>
    </Modal>
  );
}
