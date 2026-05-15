import { auth } from '@clerk/nextjs/server'
import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'

async function getOrCreateUser(supabase: ReturnType<typeof createServerClient>, clerkId: string, email: string) {
  const { data } = await supabase
    .from('users')
    .select('id')
    .eq('clerk_id', clerkId)
    .single()

  if (data) return data.id

  const { data: newUser, error } = await supabase
    .from('users')
    .insert({ clerk_id: clerkId, email })
    .select('id')
    .single()

  if (error) throw error
  return newUser.id
}

export async function GET() {
  const { userId, sessionClaims } = await auth()
  if (!userId) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

  const supabase = createServerClient()
  const email = (sessionClaims?.email as string) ?? ''
  const dbUserId = await getOrCreateUser(supabase, userId, email)

  const { data, error } = await supabase
    .from('analises')
    .select('id, nome_titular, total_excesso, total_indebito, competencias_analisadas, status, criado_em')
    .eq('user_id', dbUserId)
    .order('criado_em', { ascending: false })
    .limit(50)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ analises: data })
}

export async function POST(req: NextRequest) {
  const { userId, sessionClaims } = await auth()
  if (!userId) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

  const supabase = createServerClient()
  const email = (sessionClaims?.email as string) ?? ''
  const dbUserId = await getOrCreateUser(supabase, userId, email)

  const body = await req.json()
  const { cnis, analise, totais, laudo, nomePdf } = body

  const { data: novaAnalise, error: analiseError } = await supabase
    .from('analises')
    .insert({
      user_id: dbUserId,
      nome_titular: cnis?.titular?.nome ?? null,
      cpf_hash: cnis?.titular?.cpf
        ? Buffer.from(cnis.titular.cpf).toString('base64')
        : null,
      total_excesso: totais?.baseExcesso ?? null,
      total_indebito: totais?.inssIndevido ?? null,
      competencias_analisadas: totais?.meses ?? null,
      status: 'concluida',
    })
    .select('id')
    .single()

  if (analiseError) return NextResponse.json({ error: analiseError.message }, { status: 500 })

  await supabase.from('resultados').insert({
    analise_id: novaAnalise.id,
    payload: { cnis, analise, totais, laudo } as object,
  })

  return NextResponse.json({ id: novaAnalise.id })
}
