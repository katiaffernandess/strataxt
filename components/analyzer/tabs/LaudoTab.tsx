'use client'
import { useRef } from 'react'
import type { AnaliseState } from '@/types/cnis'
import { selicAcum } from '@/lib/selic'

function brl(v: number) {
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

export default function LaudoTab({ state }: { state: AnaliseState }) {
  const { cnis, analise, totais, laudo } = state
  const printRef = useRef<HTMLDivElement>(null)

  if (!laudo) {
    return (
      <div className="card p-8 text-center text-slate-500">
        <div className="text-3xl mb-2">📄</div>
        <p>Laudo não disponível. Execute uma nova análise.</p>
      </div>
    )
  }

  const excessos = analise.filter(a => a.status === 'EXCESSO')
  const totalComSelic = excessos.reduce((s, e) => s + e.excINSS * (1 + selicAcum(e.comp)), 0)

  function handlePrint() {
    const content = printRef.current?.innerHTML ?? ''
    const win = window.open('about:blank', '_blank')
    if (!win) return
    win.document.write(`<!DOCTYPE html><html lang="pt-BR"><head>
      <meta charset="UTF-8"/>
      <title>Laudo — ${cnis.titular.nome}</title>
      <style>
        *{box-sizing:border-box;margin:0;padding:0}
        body{font-family:Arial,sans-serif;font-size:12px;color:#1E293B;background:#fff}
        .cover{background:linear-gradient(135deg,#0D1F0D,#1A3A1A);color:#fff;padding:32px;page-break-after:always}
        .body{padding:32px}
        .section{margin-bottom:20px}
        .section h3{font-size:13px;font-weight:700;border-bottom:1px solid #E2E8F0;padding-bottom:6px;margin-bottom:10px}
        p{font-size:12px;line-height:1.7;margin-bottom:8px}
        table{width:100%;border-collapse:collapse;font-size:11px;margin-top:8px}
        th{background:#F8FAFC;padding:7px 8px;text-align:left;font-weight:600;border-bottom:1px solid #E2E8F0}
        td{padding:7px 8px;border-bottom:1px solid #F1F5F9}
        @page{margin:2cm;size:A4}
      </style>
    </head><body>${content}</body></html>`)
    win.document.close()
    setTimeout(() => win.print(), 300)
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end gap-2 print-hide">
        <button onClick={handlePrint} className="btn-primary flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
          </svg>
          Imprimir / Salvar PDF
        </button>
      </div>

      <div ref={printRef} className="card overflow-hidden">
        {/* Cover */}
        <div className="bg-gradient-to-br from-[#0D1F0D] to-[#1A3A1A] p-8 text-white">
          <div className="text-xs tracking-widest text-green-300 uppercase mb-1">Strat Tax — Inteligência Tributária</div>
          <h1 className="text-2xl font-bold mb-1">Laudo de Auditoria Previdenciária</h1>
          <div className="text-green-200 text-sm mb-6">Nº {laudo.numero} · {laudo.dataEmissao}</div>
          <div className="text-lg font-semibold">{cnis.titular.nome}</div>
          <div className="text-green-300 text-sm">CPF: {cnis.titular.cpf}</div>
          <div className="mt-6 bg-white/10 rounded-xl p-4 inline-block">
            <div className="text-xs text-green-300 uppercase tracking-widest mb-1">Potencial de recuperação</div>
            <div className="text-3xl font-bold">{brl(totalComSelic)}</div>
          </div>
        </div>

        <div className="p-8 space-y-6">
          {/* Sumário */}
          <div className="bg-brand-light border-l-4 border-brand-DEFAULT rounded-r-xl p-4">
            <div className="text-xs font-bold text-brand-DEFAULT uppercase tracking-widest mb-2">Sumário Executivo</div>
            <p className="text-sm text-slate-700 leading-relaxed">{laudo.sumarioExecutivo}</p>
          </div>

          {laudo.achados?.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-slate-700 border-b border-slate-200 pb-2 mb-3">Achados</h3>
              <div className="space-y-3">
                {laudo.achados.map((a, i) => (
                  <div key={i} className="border-l-3 border-red-400 bg-red-50 rounded-r-lg px-4 py-3">
                    <div className="text-xs font-bold text-red-600 mb-1">{a.titulo}</div>
                    <p className="text-xs text-slate-700 leading-relaxed">{a.descricao}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {laudo.fundamentacaoLegal && (
            <div>
              <h3 className="text-sm font-semibold text-slate-700 border-b border-slate-200 pb-2 mb-3">Fundamentação Legal</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{laudo.fundamentacaoLegal}</p>
            </div>
          )}

          {/* Tabela indébito */}
          {excessos.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-slate-700 border-b border-slate-200 pb-2 mb-3">Tabela de Indébito com Correção SELIC</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-slate-50">
                      {['Competência','INSS excesso','SELIC acum.','Valor corrigido'].map(h => (
                        <th key={h} className="text-left py-2 px-3 text-slate-500 font-semibold">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {excessos.map((e, i) => {
                      const selic = selicAcum(e.comp)
                      return (
                        <tr key={i} className="border-b border-slate-50">
                          <td className="py-1.5 px-3 font-mono">{e.comp}</td>
                          <td className="py-1.5 px-3">{brl(e.excINSS)}</td>
                          <td className="py-1.5 px-3">{(selic * 100).toFixed(2)}%</td>
                          <td className="py-1.5 px-3 font-semibold text-green-700">{brl(e.excINSS * (1 + selic))}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                  <tfoot>
                    <tr className="bg-slate-50 font-bold">
                      <td className="py-2 px-3" colSpan={3}>Total com correção SELIC</td>
                      <td className="py-2 px-3 text-green-700">{brl(totalComSelic)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          )}

          {laudo.recomendacoes?.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-slate-700 border-b border-slate-200 pb-2 mb-3">Recomendações</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {laudo.recomendacoes.map((r, i) => (
                  <div key={i} className="border-l-3 border-brand-DEFAULT bg-brand-light rounded-r-lg px-4 py-2.5 text-xs text-slate-700">
                    {i + 1}. {r}
                  </div>
                ))}
              </div>
            </div>
          )}

          {laudo.conclusao && (
            <div>
              <h3 className="text-sm font-semibold text-slate-700 border-b border-slate-200 pb-2 mb-3">Conclusão</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{laudo.conclusao}</p>
            </div>
          )}

          <div className="border-t border-slate-200 pt-6 mt-6">
            <div className="grid grid-cols-2 gap-16">
              <div>
                <div className="h-12 border-b border-slate-400" />
                <p className="text-xs text-slate-500 mt-2">Strat Tax Inteligência Tributária</p>
              </div>
              <div>
                <div className="h-12 border-b border-slate-400" />
                <p className="text-xs text-slate-500 mt-2">Cliente — {cnis.titular.nome}</p>
              </div>
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-700">
            ⚠️ Este laudo é elaborado com base nas informações extraídas do CNIS e nos dados públicos de SELIC/TETO.
            Os valores são estimativas e devem ser confirmados junto à Receita Federal e ao INSS antes de qualquer protocolo.
          </div>
        </div>
      </div>
    </div>
  )
}
