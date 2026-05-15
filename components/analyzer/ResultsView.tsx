'use client'
import { useState } from 'react'
import type { AnaliseState } from '@/types/cnis'
import PainelTab from './tabs/PainelTab'
import IdentificacaoTab from './tabs/IdentificacaoTab'
import VinculosTab from './tabs/VinculosTab'
import CompetenciasTab from './tabs/CompetenciasTab'
import AuditoriaTab from './tabs/AuditoriaTab'
import ConsolidadoTab from './tabs/ConsolidadoTab'
import LaudoTab from './tabs/LaudoTab'

const TABS = [
  { id: 'painel',        label: 'Painel' },
  { id: 'identificacao', label: 'Identificação' },
  { id: 'vinculos',      label: 'Vínculos' },
  { id: 'competencias',  label: 'Competências' },
  { id: 'auditoria',     label: 'Auditoria' },
  { id: 'consolidado',   label: 'Consolidado' },
  { id: 'laudo',         label: 'Laudo', highlight: true },
]

interface Props {
  state: AnaliseState
  onNova: () => void
  isSaved?: boolean
}

export default function ResultsView({ state, onNova, isSaved }: Props) {
  const [tab, setTab] = useState('painel')
  const { totais } = state

  function formatBRL(v: number) {
    return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
  }

  const kpis = [
    { label: 'Vínculos', value: state.cnis.vinculos.length, color: 'blue' },
    { label: 'Competências', value: totais.meses, color: 'slate' },
    { label: 'Com excesso', value: totais.mesesExcesso, color: 'red' },
    { label: 'Concorrentes', value: totais.concorrentes, color: 'amber' },
    { label: 'Base excesso', value: formatBRL(totais.baseExcesso), color: 'orange' },
    { label: 'INSS indevido', value: formatBRL(totais.inssIndevido), color: 'green' },
  ]

  const tabContent: Record<string, React.ReactNode> = {
    painel:        <PainelTab state={state} />,
    identificacao: <IdentificacaoTab cnis={state.cnis} />,
    vinculos:      <VinculosTab vinculos={state.cnis.vinculos} analise={state.analise} />,
    competencias:  <CompetenciasTab analise={state.analise} />,
    auditoria:     <AuditoriaTab analise={state.analise} />,
    consolidado:   <ConsolidadoTab analise={state.analise} totais={state.totais} />,
    laudo:         <LaudoTab state={state} />,
  }

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      {/* Topbar */}
      <div className="bg-[#111C11] text-white px-6 py-3 flex items-center justify-between sticky top-0 z-40">
        <div>
          <div className="font-bold text-sm">Strat Tax — CNIS Analyzer</div>
          <div className="text-xs opacity-60">{state.cnis.titular.nome}</div>
        </div>
        <div className="flex items-center gap-2">
          {!isSaved && (
            <span className="text-xs text-amber-300 border border-amber-400/30 px-2 py-0.5 rounded-full">
              Não salvo
            </span>
          )}
          <button onClick={onNova} className="btn-ghost text-xs px-3 py-1.5 rounded-lg border border-white/20 hover:bg-white/10 transition">
            + Nova análise
          </button>
        </div>
      </div>

      {/* KPI bar */}
      <div className="bg-white border-b border-slate-200 px-6 py-3">
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 max-w-5xl mx-auto">
          {kpis.map(k => (
            <div key={k.label} className="text-center">
              <div className="text-xs text-slate-500 font-medium uppercase tracking-wide">{k.label}</div>
              <div className={`text-base font-bold mt-0.5 ${k.color === 'red' ? 'text-red-600' : k.color === 'green' ? 'text-brand-DEFAULT' : k.color === 'amber' ? 'text-amber-600' : 'text-slate-800'}`}>
                {k.value}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-slate-200 px-6 overflow-x-auto">
        <div className="flex gap-0.5 max-w-5xl mx-auto">
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-3 text-xs font-medium border-b-2 -mb-px transition whitespace-nowrap
                ${tab === t.id
                  ? t.highlight ? 'border-brand-DEFAULT text-brand-DEFAULT bg-brand-light' : 'border-brand-DEFAULT text-brand-DEFAULT'
                  : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50'}`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 p-6 max-w-5xl mx-auto w-full">
        {tabContent[tab]}
      </div>
    </div>
  )
}
