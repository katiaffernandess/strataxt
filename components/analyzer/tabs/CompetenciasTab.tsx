'use client'
import { useState } from 'react'
import type { CompetenciaAnalise } from '@/types/cnis'

function brl(v: number) {
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

export default function CompetenciasTab({ analise }: { analise: CompetenciaAnalise[] }) {
  const [search, setSearch] = useState('')
  const [onlyExcess, setOnlyExcess] = useState(false)
  const [page, setPage] = useState(0)
  const PER_PAGE = 30

  const filtered = analise.filter(a => {
    if (onlyExcess && a.status !== 'EXCESSO') return false
    if (search && !a.comp.includes(search) && !a.items.some(i => i.empresa.toLowerCase().includes(search.toLowerCase()))) return false
    return true
  })

  const pages = Math.ceil(filtered.length / PER_PAGE)
  const slice = filtered.slice(page * PER_PAGE, (page + 1) * PER_PAGE)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3 items-center">
        <input
          type="text"
          placeholder="Buscar competência ou empresa..."
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(0) }}
          className="border border-slate-200 rounded-lg px-3 py-2 text-sm flex-1 min-w-48"
        />
        <label className="flex items-center gap-2 text-sm cursor-pointer select-none">
          <input type="checkbox" checked={onlyExcess} onChange={e => { setOnlyExcess(e.target.checked); setPage(0) }} className="rounded accent-brand-DEFAULT" />
          Somente excessos
        </label>
        <span className="text-xs text-slate-400">{filtered.length} registros</span>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                {['Competência','Empresa(s)','Remuneração','INSS retido','INSS correto','Excesso','Status'].map(h => (
                  <th key={h} className="text-left py-2.5 px-3 text-slate-500 font-semibold uppercase tracking-wide whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {slice.map((a, i) => (
                <tr key={i} className={`border-b border-slate-50 hover:bg-slate-50 ${a.status === 'EXCESSO' ? 'bg-red-50/30' : ''}`}>
                  <td className="py-2 px-3 font-mono font-medium">{a.comp}</td>
                  <td className="py-2 px-3 max-w-xs">
                    {a.items.map((it, j) => (
                      <div key={j} className="truncate text-slate-600">{it.empresa}</div>
                    ))}
                  </td>
                  <td className="py-2 px-3 text-right">{brl(a.totalRem)}</td>
                  <td className="py-2 px-3 text-right">{brl(a.inssRet)}</td>
                  <td className="py-2 px-3 text-right">{brl(a.inssCor)}</td>
                  <td className={`py-2 px-3 text-right font-semibold ${a.excINSS > 0 ? 'text-red-600' : 'text-slate-400'}`}>
                    {a.excINSS > 0 ? brl(a.excINSS) : '—'}
                  </td>
                  <td className="py-2 px-3">
                    <span className={a.status === 'EXCESSO' ? 'badge-excess' : a.status === 'CONCORRENTE' ? 'badge-concurrent' : 'badge-normal'}>
                      {a.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {pages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100">
            <button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0} className="btn-secondary text-xs px-3 py-1.5 disabled:opacity-40">← Anterior</button>
            <span className="text-xs text-slate-500">Página {page + 1} de {pages}</span>
            <button onClick={() => setPage(p => Math.min(pages - 1, p + 1))} disabled={page === pages - 1} className="btn-secondary text-xs px-3 py-1.5 disabled:opacity-40">Próxima →</button>
          </div>
        )}
      </div>
    </div>
  )
}
