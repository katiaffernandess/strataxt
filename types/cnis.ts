export interface CnisTitular {
  nome: string
  cpf: string
  nit: string
  dataNascimento: string
  nomeMae: string
}

export interface CnisRemuneracao {
  competencia: string
  valor: number
  indicadores: string[]
}

export interface CnisVinculo {
  seq: number
  cnpj: string
  empresa: string
  tipoFiliado: string
  dataInicio: string
  dataFim: string
  indicadores: string[]
  remuneracoes: CnisRemuneracao[]
}

export interface CnisBeneficio {
  seq: number
  nb: string
  especie: string
  dataInicio: string
  dataFim: string
  situacao: string
}

export interface CnisData {
  titular: CnisTitular
  vinculos: CnisVinculo[]
  beneficios: CnisBeneficio[]
}

export interface CompetenciaItem {
  cnpj: string
  empresa: string
  tipo: string
  rem: number
  inssCalc: number
  indicadores: string[]
}

export interface CompetenciaAnalise {
  comp: string
  year: number
  mes: number
  items: CompetenciaItem[]
  totalRem: number
  teto: number
  inssRet: number
  inssCor: number
  excINSS: number
  baseExc: number
  concorrente: boolean
  status: 'EXCESSO' | 'CONCORRENTE' | 'NORMAL'
}

export interface Totais {
  meses: number
  mesesExcesso: number
  baseExcesso: number
  inssIndevido: number
  concorrentes: number
}

export interface LaudoData {
  numero: string
  dataEmissao: string
  sumarioExecutivo: string
  introducao: string
  fundamentacaoLegal: string
  metodologia: string
  achados: { titulo: string; descricao: string }[]
  anosDetalhados: { ano: number; narrativa: string }[]
  conclusao: string
  recomendacoes: string[]
}

export interface AnaliseState {
  cnis: CnisData
  analise: CompetenciaAnalise[]
  totais: Totais
  laudo: LaudoData | null
}
