import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { createServerClient } from '@/lib/supabase/server'
import ResultsViewServer from '@/components/analyzer/ResultsViewServer'

export default async function AnalisePage({ params }: { params: { id: string } }) {
  const { userId } = await auth()
  if (!userId) redirect('/sign-in')

  const supabase = createServerClient()

  const { data: user } = await supabase
    .from('users')
    .select('id')
    .eq('clerk_id', userId)
    .single()

  if (!user) redirect('/dashboard')

  const { data: analise } = await supabase
    .from('analises')
    .select('*, resultados(payload)')
    .eq('id', params.id)
    .eq('user_id', user.id)
    .single()

  if (!analise) redirect('/dashboard')

  const payload = (analise.resultados as { payload: unknown }[] | null)?.[0]?.payload

  return <ResultsViewServer state={payload as never} analiseId={params.id} />
}
