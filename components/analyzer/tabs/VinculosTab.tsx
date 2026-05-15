import type { CnisVinculo, CompetenciaAnalise } from '@/types/cnis'

function brl(v: number) {
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

const COLORS = ['#2563EB','#DC2626','#D97706','#059669','#7C3AED','#DB2777','#0891B2','#65A30D']

export default function VinculosTab({ vinculos, analise }: { vinculos: CnisVinculo[]; analise: CompetenciaAnalise[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {vinculos.map((v, i) => {
        const rems = v.remuneracoes ?? []
        const totalRem = rems.reduce((s, r) => s + (r.valor ?? 0), 0)
        const totalInss = analise
          .flatMap(a => a.items)
          .filter(it => it.cnpj === v.cnpj)
          .reduce((s, it) => s + it.inssCalc, 0)

        return (
          <div key={i} className="card p-4" style={{ borderLeft: `4px solid ${COLORS[i % COLORS.length]}` }}>
            <div className="flex items-start justify-between gap-2 mb-3">
              <div>
                <div className="text-sm font-semibold text-slate-800">{v.empresa || 'Empresa não identificada'}</div>
                <div className="text-xs text-slate-400 font-mono mt-0.5">{v.cnpj}</div>
              </div>
              <span className="flex-shrink-0 text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">
                #{v.seq ?? i + 1}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 mb-3">
              {[
                { label: 'Tipo', value: v.tipoFiliado },
                { label: 'Competências', value: rems.length },
                { label: 'Início', value: v.dataInicio },
                { label: 'Fim', value: v.dataFim || 'Em vigor' },
              ].map(f => (
                <div key={f.label} className="bg-slate-50 rounded-lg px-3 py-2">
                  <div className="text-xs text-slate-400">{f.label}</div>
                  <div className="text-xs font-medium text-slate-700 mt-0.5">{f.value || '—'}</div>
                </div>
              ))}
            </div>

            <div className="flex justify-between text-xs pt-3 border-t border-slate-100">
              <div>
                <div className="text-slate-400">Total remunerado</div>
                <div className="font-semibold text-slate-700">{brl(totalRem)}</div>
              </div>
              <div className="text-right">
                <div className="text-slate-400">INSS calculado</div>
                <div className="font-semibold text-slate-700">{brl(totalInss)}</div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
