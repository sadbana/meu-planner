/** Preferências pequenas de interface (não fazem parte do backup). */
export function lerPreferencia<T extends string>(chave: string, permitidos: readonly T[], padrao: T): T {
  try {
    const v = window.localStorage.getItem(`planner:pref:${chave}`);
    return v && (permitidos as readonly string[]).includes(v) ? (v as T) : padrao;
  } catch {
    return padrao;
  }
}

export function gravarPreferencia(chave: string, valor: string): void {
  try {
    window.localStorage.setItem(`planner:pref:${chave}`, valor);
  } catch {
    /* ignora */
  }
}
