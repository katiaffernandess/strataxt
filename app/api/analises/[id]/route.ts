import { auth } from '@clerk/nextjs/server'
import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'

async function getUserDbId(supabase: ReturnType<typeof createServerClient>, clerkId: string) {
  const { data } = await supabase.from('users').select('id').eq('clerk_id', clerkId).single()
  return data?.id ?? null
}

export async function GET(_req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

  const supabase = createServerClient()
  const dbUserId = await getUserDbId(supabase, userId)
  if (!dbUserId) return NextResponse.json({ error: 'Usuário não encontrado' }, { status: 404 })

  const { data: analise, error } = await supabase
    .from('analises')
    .select('*, resultados(payload)')
    .eq('id', id)
    .eq('user_id', dbUserId)
    .single()

  if (error || !analise) return NextResponse.json({ error: 'Não encontrado' }, { status: 404 })
  return NextResponse.json({ analise })
}

export async function DELETE(_req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

  const supabase = createServerClient()
  const dbUserId = await getUserDbId(supabase, userId)
  if (!dbUserId) return NextResponse.json({ error: 'Usuário não encontrado' }, { status: 404 })

  const { error } = await supabase
    .from('analises')
    .delete()
    .eq('id', id)
    .eq('user_id', dbUserId)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}
