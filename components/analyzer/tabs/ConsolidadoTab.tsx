import type { CompetenciaAnalise, Totais } from '@/types/cnis'

function brl(v: number) {
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

export default function ConsolidadoTab({ analise, totais }: { analise: CompetenciaAnalise[]; totais: Totais }) {
  const byYear = analise.reduce<Record<number, { meses: number; excessos: number; base: number; inss: number; teto: number }>>((acc, a) => {
    if (!acc[a.year]) acc[a.year] = { meses: 0, excessos: 0, base: 0, inss: 0, teto: a.teto }
    acc[a.year].meses++
    if (a.status === 'EXCESSO') { acc[a.year].excessos++; acc[a.year].base += a.baseExc; acc[a.year].inss += a.excINSS }
    return acc
  }, {})
  const years = Object.keys(byYear).map(Number).sort()

  return (
    <div className="space-y-4">
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                {['Ano','Teto','Competências','Com excesso','Base excedente','INSS indevido','Status'].map(h => (
                  <th key={h} className="text-left py-2.5 px-3 text-slate-500 font-semibold uppercase tracking-wide whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {years.map(ano => {
                const d = byYear[ano]
                return (
                  <tr key={ano} className="border-b border-slate-50 hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-semibold">{ano}</td>
                    <td className="py-2.5 px-3">{brl(d.teto)}</td>
                    <td className="py-2.5 px-3">{d.meses}</td>
                    <td className={`py-2.5 px-3 ${d.excessos > 0 ? 'text-red-600 font-semibold' : ''}`}>{d.excessos}</td>
                    <td className="py-2.5 px-3">{d.base > 0 ? brl(d.base) : '—'}</td>
                    <td className={`py-2.5 px-3 font-semibold ${d.inss > 0 ? 'text-red-600' : 'text-slate-400'}`}>
                      {d.inss > 0 ? brl(d.inss) : '—'}
                    </td>
                    <td className="py-2.5 px-3">
                      <span className={d.excessos > 0 ? 'badge-excess' : 'badge-normal'}>
                        {d.excessos > 0 ? 'EXCESSO' : 'OK'}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
            <tfoot>
              <tr className="bg-slate-100 font-bold text-slate-700">
                <td colSpan={3} className="py-2.5 px-3">Total</td>
                <td className="py-2.5 px-3 text-red-600">{totais.mesesExcesso}</td>
                <td className="py-2.5 px-3">{brl(totais.baseExcesso)}</td>
                <td className="py-2.5 px-3 text-red-600">{brl(totais.inssIndevido)}</td>
                <td className="py-2.5 px-3" />
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  )
}
