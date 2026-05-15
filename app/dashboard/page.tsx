import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { createServerClient } from '@/lib/supabase/server'
import Link from 'next/link'

function brl(v: number | null) {
  if (!v) return '—'
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

function relDate(iso: string) {
  const d = new Date(iso)
  const diff = Date.now() - d.getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'agora'
  if (mins < 60) return `${mins}min atrás`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h atrás`
  return d.toLocaleDateString('pt-BR')
}

export default async function DashboardPage() {
  const { userId } = await auth()
  if (!userId) redirect('/sign-in')

  const supabase = createServerClient()

  const { data: user } = await supabase
    .from('users')
    .select('id, nome, plano')
    .eq('clerk_id', userId)
    .single()

  const analises = user ? (await supabase
    .from('analises')
    .select('id, nome_titular, total_indebito, competencias_analisadas, status, criado_em')
    .eq('user_id', user.id)
    .order('criado_em', { ascending: false })
    .limit(50)
  ).data ?? [] : []

  const totalRecuperavel = analises.reduce((s, a) => s + (a.total_indebito ?? 0), 0)

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Topbar */}
      <div className="bg-[#111C11] text-white px-6 py-4 flex items-center justify-between sticky top-0 z-40">
        <div>
          <div className="font-bold">Strat Tax — CNIS Analyzer</div>
          <div className="text-xs text-green-300 opacity-80">Dashboard</div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-400 border border-slate-600 px-2 py-0.5 rounded-full capitalize">
            {user?.plano ?? 'free'}
          </span>
          <Link href="/dashboard/nova" className="btn-primary text-sm px-4 py-2 rounded-lg bg-brand-DEFAULT hover:bg-brand-dark text-white font-medium transition">
            + Nova análise
          </Link>
        </div>
      </div>

      <div className="max-w-5xl mx-auto p-6 space-y-6">
        {/* Resumo */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: 'Análises realizadas', value: analises.length, color: 'brand' },
            { label: 'Com excesso identificado', value: analises.filter(a => (a.total_indebito ?? 0) > 0).length, color: 'red' },
            { label: 'Total potencial recuperável', value: brl(totalRecuperavel), color: 'green' },
          ].map(k => (
            <div key={k.label} className="card p-5">
              <div className="text-xs text-slate-500 uppercase tracking-wide font-medium">{k.label}</div>
              <div className={`text-2xl font-bold mt-1 ${k.color === 'red' ? 'text-red-600' : k.color === 'green' ? 'text-brand-DEFAULT' : 'text-slate-800'}`}>
                {k.value}
              </div>
            </div>
          ))}
        </div>

        {/* Lista de análises */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-slate-700">Análises recentes</h2>
          </div>

          {analises.length === 0 ? (
            <div className="card p-12 text-center">
              <div className="text-4xl mb-3">📂</div>
              <h3 className="font-semibold text-slate-700 mb-1">Nenhuma análise ainda</h3>
              <p className="text-sm text-slate-400 mb-4">Faça upload de um CNIS para começar</p>
              <Link href="/dashboard/nova" className="btn-primary inline-block px-6 py-2 rounded-lg bg-brand-DEFAULT text-white text-sm font-medium hover:bg-brand-dark transition">
                Iniciar primeira análise
              </Link>
            </div>
          ) : (
            <div className="card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      {['Titular','INSS indevido','Competências','Status','Data',''].map(h => (
                        <th key={h} className="text-left py-3 px-4 text-xs text-slate-500 font-semibold uppercase tracking-wide whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {analises.map(a => (
                      <tr key={a.id} className="border-b border-slate-50 hover:bg-slate-50 group">
                        <td className="py-3 px-4 font-medium text-slate-800">{a.nome_titular ?? '—'}</td>
                        <td className={`py-3 px-4 font-semibold ${(a.total_indebito ?? 0) > 0 ? 'text-red-600' : 'text-slate-400'}`}>
                          {brl(a.total_indebito)}
                        </td>
                        <td className="py-3 px-4 text-slate-500">{a.competencias_analisadas ?? '—'}</td>
                        <td className="py-3 px-4">
                          <span className={a.status === 'concluida' ? 'badge-normal' : a.status === 'erro' ? 'badge-excess' : 'badge-concurrent'}>
                            {a.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-400 text-xs">{relDate(a.criado_em)}</td>
                        <td className="py-3 px-4">
                          <Link href={`/dashboard/analise/${a.id}`}
                            className="text-xs text-brand-DEFAULT font-medium opacity-0 group-hover:opacity-100 transition hover:underline">
                            Ver →
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
