'use client'
import { useRef, useState, DragEvent } from 'react'

interface Props {
  onFile: (file: File) => void
  loading: boolean
}

export default function UploadZone({ onFile, loading }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [drag, setDrag] = useState(false)

  function handleDrop(e: DragEvent) {
    e.preventDefault()
    setDrag(false)
    const file = e.dataTransfer.files[0]
    if (file?.type === 'application/pdf') onFile(file)
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) onFile(file)
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 p-6">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-brand-DEFAULT mb-4">
            <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Análise de CNIS</h1>
          <p className="text-slate-500 mt-1 text-sm">
            Faça upload do extrato CNIS para identificar excessos de contribuição previdenciária
          </p>
        </div>

        {/* Drop zone */}
        <div
          onClick={() => !loading && inputRef.current?.click()}
          onDragOver={e => { e.preventDefault(); setDrag(true) }}
          onDragLeave={() => setDrag(false)}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all
            ${drag ? 'border-brand-DEFAULT bg-brand-light scale-[1.01]' : 'border-slate-200 bg-white hover:border-brand-DEFAULT hover:bg-brand-light'}
            ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <svg className="w-10 h-10 text-slate-300 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
          <p className="text-slate-600 font-medium mb-1">
            {loading ? 'Processando...' : 'Arraste o PDF do CNIS aqui'}
          </p>
          <p className="text-slate-400 text-sm mb-4">ou clique para selecionar</p>
          <span className="inline-block px-3 py-1 rounded-full bg-slate-100 text-slate-500 text-xs font-mono">
            .pdf — extraído do Meu INSS
          </span>
          <input ref={inputRef} type="file" accept=".pdf" className="hidden" onChange={handleChange} />
        </div>

        {/* Feature grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
          {[
            { icon: '🔍', title: 'IA avançada', desc: 'GPT-4o extrai todos os vínculos' },
            { icon: '📊', title: 'Cálculo INSS', desc: 'Alíquotas históricas 1994–2026' },
            { icon: '💰', title: 'Valor a recuperar', desc: 'Com correção SELIC acumulada' },
            { icon: '📄', title: 'Laudo formal', desc: 'Relatório pronto para protocolo' },
          ].map(f => (
            <div key={f.title} className="bg-white border border-slate-100 rounded-xl p-3 text-center shadow-sm">
              <div className="text-2xl mb-1">{f.icon}</div>
              <div className="text-xs font-semibold text-slate-700">{f.title}</div>
              <div className="text-xs text-slate-400 mt-0.5">{f.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
