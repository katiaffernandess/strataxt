import type { CnisVinculo, CompetenciaAnalise } from '@/types/cnis'

const TETO: Record<number, number> = {
  1994:639.90,1995:832.66,1996:957.05,1997:1031.87,1998:1081.50,
  1999:1255.32,2000:1328.25,2001:1430.00,2002:1561.56,2003:1869.34,
  2004:2508.72,2005:2668.15,2006:2801.82,2007:2894.28,2008:3038.99,
  2009:3218.90,2010:3467.40,2011:3691.74,2012:3916.20,2013:4159.00,
  2014:4390.24,2015:4663.75,2016:5189.82,2017:5531.31,2018:5645.80,
  2019:5839.45,2020:6101.06,2021:6433.57,2022:7087.22,2023:7786.02,
  2024:7786.02,2025:8157.41,2026:8475.55,
}

export function calcINSS(rem: number, year: number): number | null {
  const teto = TETO[year]
  if (!teto || !rem) return null
  const base = Math.min(rem, teto)
  if (year >= 2020) {
    const faixas = [
      { limite: 1412.00,    aliq: 0.075, deducao: 0 },
      { limite: 2666.68,    aliq: 0.09,  deducao: 21.18 },
      { limite: 4000.03,    aliq: 0.12,  deducao: 101.18 },
      { limite: Infinity,   aliq: 0.14,  deducao: 181.18 },
    ]
    for (const f of faixas) {
      if (base <= f.limite) return Math.round((base * f.aliq - f.deducao) * 100) / 100
    }
    return Math.round(base * 0.14 * 100) / 100
  }
  const aliq = base <= teto * 0.3 ? 0.08 : base <= teto * 0.6 ? 0.09 : 0.11
  return Math.round(base * aliq * 100) / 100
}

export function buildAnalise(vinculos: CnisVinculo[]): CompetenciaAnalise[] {
  const map = new Map<string, CompetenciaAnalise>()

  for (const vinculo of vinculos) {
    for (const rem of vinculo.remuneracoes ?? []) {
      if (!rem.competencia || !rem.valor) continue
      const [mes, ano] = rem.competencia.split('/')
      const year = parseInt(ano)
      const teto = TETO[year] ?? 0
      const inssCalc = calcINSS(rem.valor, year) ?? 0

      if (!map.has(rem.competencia)) {
        map.set(rem.competencia, {
          comp: rem.competencia,
          year,
          mes: parseInt(mes),
          items: [],
          totalRem: 0,
          teto,
          inssRet: 0,
          inssCor: 0,
          excINSS: 0,
          baseExc: 0,
          concorrente: false,
          status: 'NORMAL',
        })
      }

      const entry = map.get(rem.competencia)!
      entry.items.push({
        cnpj: vinculo.cnpj ?? '',
        empresa: vinculo.empresa ?? '',
        tipo: vinculo.tipoFiliado ?? '',
        rem: rem.valor,
        inssCalc,
        indicadores: rem.indicadores ?? [],
      })
    }
  }

  for (const entry of map.values()) {
    entry.totalRem = entry.items.reduce((s, i) => s + i.rem, 0)
    entry.inssRet  = entry.items.reduce((s, i) => s + i.inssCalc, 0)
    entry.inssCor  = calcINSS(entry.totalRem, entry.year) ?? 0
    entry.excINSS  = Math.max(0, Math.round((entry.inssRet - entry.inssCor) * 100) / 100)
    entry.baseExc  = entry.excINSS > 0
      ? Math.max(0, entry.totalRem - entry.teto)
      : 0
    entry.concorrente = entry.items.length > 1
    entry.status = entry.excINSS > 0 ? 'EXCESSO'
      : entry.concorrente ? 'CONCORRENTE'
      : 'NORMAL'
  }

  return Array.from(map.values()).sort((a, b) => {
    if (a.year !== b.year) return a.year - b.year
    return a.mes - b.mes
  })
}

export function calcTotais(analise: CompetenciaAnalise[]) {
  return {
    meses: analise.length,
    mesesExcesso: analise.filter(a => a.status === 'EXCESSO').length,
    baseExcesso: analise.reduce((s, a) => s + a.baseExc, 0),
    inssIndevido: analise.reduce((s, a) => s + a.excINSS, 0),
    concorrentes: analise.filter(a => a.concorrente).length,
  }
}
