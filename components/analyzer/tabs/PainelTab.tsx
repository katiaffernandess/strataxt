'use client'
import type { AnaliseState } from '@/types/cnis'
import { selicAcum } from '@/lib/selic'

function brl(v: number) {
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

export default function PainelTab({ state }: { state: AnaliseState }) {
  const { analise, totais } = state
  const excessos = analise.filter(a => a.status === 'EXCESSO')

  const byYear = excessos.reduce<Record<number, { excesso: number; base: number; meses: number }>>((acc, e) => {
    if (!acc[e.year]) acc[e.year] = { excesso: 0, base: 0, meses: 0 }
    acc[e.year].excesso += e.excINSS
    acc[e.year].base += e.baseExc
    acc[e.year].meses++
    return acc
  }, {})

  const totalComSelic = excessos.reduce((sum, e) => {
    const selic = selicAcum(e.comp)
    return sum + e.excINSS * (1 + selic)
  }, 0)

  const years = Object.keys(byYear).map(Number).sort()
  const maxExcesso = Math.max(...Object.values(byYear).map(v => v.excesso), 1)

  return (
    <div className="space-y-6">
      {totais.mesesExcesso === 0 && (
        <div className="card p-6 text-center text-slate-500">
          <div className="text-4xl mb-2">✅</div>
          <p className="font-medium">Nenhum excesso de contribuição encontrado.</p>
        </div>
      )}

      {totais.mesesExcesso > 0 && (
        <>
          {/* Destaque */}
          <div className="card p-6 bg-gradient-to-br from-[#0D1F0D] to-[#1A3A1A] text-white">
            <div className="text-xs text-green-300 font-semibold uppercase tracking-widest mb-1">
              Potencial de recuperação (com SELIC)
            </div>
            <div className="text-4xl font-bold">{brl(totalComSelic)}</div>
            <div className="text-green-300 text-sm mt-2">
              INSS bruto indevido: {brl(totais.inssIndevido)} · {totais.mesesExcesso} competências
            </div>
          </div>

          {/* Gráfico por ano */}
          {years.length > 0 && (
            <div className="card p-5">
              <h3 className="text-sm font-semibold text-slate-700 mb-4">Excesso de INSS por ano</h3>
              <div className="space-y-2">
                {years.map(ano => {
                  const pct = (byYear[ano].excesso / maxExcesso) * 100
                  return (
                    <div key={ano} className="flex items-center gap-3">
                      <span className="text-xs text-slate-500 w-10 text-right">{ano}</span>
                      <div className="flex-1 bg-slate-100 rounded-full h-5 relative">
                        <div
                          className="bg-brand-DEFAULT h-5 rounded-full transition-all duration-700"
                          style={{ width: `${pct}%` }}
                        />
                        <span className="absolute right-2 top-0 text-xs leading-5 text-slate-600 font-medium">
                          {brl(byYear[ano].excesso)}
                        </span>
                      </div>
                      <span className="text-xs text-slate-400 w-16 text-right">
                        {byYear[ano].meses} mes{byYear[ano].meses !== 1 ? 'es' : ''}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Cards por ano */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {years.map(ano => (
              <div key={ano} className="card p-4 border-l-4 border-l-red-400">
                <div className="text-sm font-bold text-slate-800">{ano}</div>
                <div className="mt-2 space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500">INSS excesso</span>
                    <span className="font-medium text-red-600">{brl(byYear[ano].excesso)}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500">Base excedente</span>
                    <span className="font-medium">{brl(byYear[ano].base)}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500">Competências</span>
                    <span className="font-medium">{byYear[ano].meses}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
