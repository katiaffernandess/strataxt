import type { CompetenciaAnalise } from '@/types/cnis'
import { selicAcum } from '@/lib/selic'

function brl(v: number) {
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

export default function AuditoriaTab({ analise }: { analise: CompetenciaAnalise[] }) {
  const excessos = analise.filter(a => a.status === 'EXCESSO')
  const byYear = excessos.reduce<Record<number, CompetenciaAnalise[]>>((acc, e) => {
    if (!acc[e.year]) acc[e.year] = []
    acc[e.year].push(e)
    return acc
  }, {})
  const years = Object.keys(byYear).map(Number).sort()

  if (years.length === 0) {
    return <div className="card p-8 text-center text-slate-500">Nenhum excesso encontrado para auditoria.</div>
  }

  return (
    <div className="space-y-4">
      {years.map(ano => {
        const items = byYear[ano]
        const totalExc = items.reduce((s, i) => s + i.excINSS, 0)
        const totalBase = items.reduce((s, i) => s + i.baseExc, 0)

        return (
          <div key={ano} className="card overflow-hidden">
            <div className="bg-red-50 border-b border-red-100 px-5 py-3 flex flex-wrap items-center justify-between gap-3">
              <span className="font-semibold text-red-700 text-sm">{ano}</span>
              <div className="flex gap-6 text-xs">
                <div><span className="text-slate-500">Meses: </span><span className="font-medium">{items.length}</span></div>
                <div><span className="text-slate-500">Base excedente: </span><span className="font-medium">{brl(totalBase)}</span></div>
                <div><span className="text-slate-500">INSS indevido: </span><span className="font-semibold text-red-600">{brl(totalExc)}</span></div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100">
                    {['Competência','Empresas','Rem. total','Teto','INSS retido','INSS correto','Excesso','SELIC %','Com correção'].map(h => (
                      <th key={h} className="text-left py-2.5 px-3 text-slate-500 font-semibold uppercase tracking-wide whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {items.map((a, i) => {
                    const selic = selicAcum(a.comp)
                    return (
                      <tr key={i} className="border-b border-slate-50 hover:bg-slate-50">
                        <td className="py-2 px-3 font-mono">{a.comp}</td>
                        <td className="py-2 px-3">
                          {a.items.map((it, j) => <div key={j} className="truncate max-w-[140px]">{it.empresa}</div>)}
                        </td>
                        <td className="py-2 px-3 text-right">{brl(a.totalRem)}</td>
                        <td className="py-2 px-3 text-right">{brl(a.teto)}</td>
                        <td className="py-2 px-3 text-right">{brl(a.inssRet)}</td>
                        <td className="py-2 px-3 text-right">{brl(a.inssCor)}</td>
                        <td className="py-2 px-3 text-right font-semibold text-red-600">{brl(a.excINSS)}</td>
                        <td className="py-2 px-3 text-right text-slate-500">{(selic * 100).toFixed(2)}%</td>
                        <td className="py-2 px-3 text-right font-semibold text-green-700">{brl(a.excINSS * (1 + selic))}</td>
                      </tr>
                    )
                  })}
                </tbody>
                <tfoot>
                  <tr className="bg-slate-50 font-semibold">
                    <td colSpan={6} className="py-2 px-3 text-slate-600">Total {ano}</td>
                    <td className="py-2 px-3 text-right text-red-600">{brl(totalExc)}</td>
                    <td className="py-2 px-3" />
                    <td className="py-2 px-3 text-right text-green-700">
                      {brl(items.reduce((s, a) => s + a.excINSS * (1 + selicAcum(a.comp)), 0))}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        )
      })}
    </div>
  )
}
