'use client'
import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import UploadZone from '@/components/analyzer/UploadZone'
import ProcessingView from '@/components/analyzer/ProcessingView'
import ResultsView from '@/components/analyzer/ResultsView'
import type { AnaliseState } from '@/types/cnis'

type Screen = 'upload' | 'processing' | 'results'

export default function NovaAnalisePage() {
  const router = useRouter()
  const [screen, setScreen]   = useState<Screen>('upload')
  const [step, setStep]       = useState(0)
  const [fileName, setFileName] = useState('')
  const [state, setState]     = useState<AnaliseState | null>(null)
  const [savedId, setSavedId] = useState<string | null>(null)
  const [error, setError]     = useState<string | null>(null)

  const handleFile = useCallback(async (file: File) => {
    setError(null)
    setFileName(file.name)
    setScreen('processing')
    setStep(1)

    try {
      // Passo 1–4: envia PDF para o servidor (extração + IA acontece lá)
      setStep(2)
      const form = new FormData()
      form.append('file', file)

      const parseRes = await fetch('/api/parse-cnis', { method: 'POST', body: form })
      setStep(4)

      if (!parseRes.ok) {
        const err = await parseRes.json().catch(() => ({ error: 'Erro desconhecido' }))
        throw new Error(err.error ?? 'Erro ao analisar CNIS')
      }

      const { cnis, analise, totais } = await parseRes.json()
      setStep(5)

      // Gera laudo
      const laudoRes = await fetch('/api/generate-laudo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cnis, analise, totais, laudo: null }),
      })
      const laudoData = laudoRes.ok ? await laudoRes.json() : { laudo: null }
      setStep(6)

      const finalState: AnaliseState = { cnis, analise, totais, laudo: laudoData.laudo }
      setState(finalState)

      // Salva no Supabase
      const saveRes = await fetch('/api/analises', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...finalState, nomePdf: file.name }),
      })
      if (saveRes.ok) {
        const { id } = await saveRes.json()
        setSavedId(id)
      }

      setScreen('results')
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Erro desconhecido'
      setError(msg)
      setScreen('upload')
    }
  }, [])

  if (screen === 'processing') {
    return <ProcessingView currentStep={step} fileName={fileName} />
  }

  if (screen === 'results' && state) {
    return (
      <ResultsView
        state={state}
        isSaved={!!savedId}
        onNova={() => { setState(null); setSavedId(null); setScreen('upload') }}
      />
    )
  }

  return (
    <div>
      {error && (
        <div className="fixed top-4 right-4 z-50 bg-red-50 border border-red-200 text-red-700
                        px-4 py-3 rounded-xl shadow-lg max-w-sm text-sm">
          <strong>Erro:</strong> {error}
          <button onClick={() => setError(null)} className="ml-3 text-red-400 hover:text-red-600">✕</button>
        </div>
      )}
      <UploadZone onFile={handleFile} loading={false} />
    </div>
  )
}
