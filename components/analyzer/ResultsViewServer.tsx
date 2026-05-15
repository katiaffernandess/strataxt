'use client'
import { useRouter } from 'next/navigation'
import ResultsView from './ResultsView'
import type { AnaliseState } from '@/types/cnis'

export default function ResultsViewServer({ state, analiseId }: { state: AnaliseState; analiseId: string }) {
  const router = useRouter()
  return (
    <ResultsView
      state={state}
      isSaved={true}
      onNova={() => router.push('/dashboard/nova')}
    />
  )
}
