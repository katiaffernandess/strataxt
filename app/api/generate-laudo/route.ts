import { auth } from '@clerk/nextjs/server'
import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'
import type { AnaliseState, LaudoData } from '@/types/cnis'

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

export async function POST(req: NextRequest) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

  try {
    const state: AnaliseState = await req.json()
    const { cnis, analise, totais } = state
    const excessos = analise.filter(a => a.status === 'EXCESSO')

    const anosComExcesso = [...new Set(excessos.map(e => e.year))].sort()
    const valorTotal = totais.inssIndevido.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

    const prompt = `Você é um especialista tributário da Strat Tax. Gere um laudo de auditoria previdenciária em português formal do Brasil.

Dados do titular: ${cnis.titular.nome}, CPF ${cnis.titular.cpf}
Total INSS indevido: ${valorTotal}
Meses com excesso: ${totais.mesesExcesso} de ${totais.meses} analisados
Anos com excesso: ${anosComExcesso.join(', ')}
Vínculos analisados: ${cnis.vinculos.length}
Excesso por ano (ano: valor_inss_excesso): ${anosComExcesso.map(ano => {
  const v = excessos.filter(e => e.year === ano).reduce((s, e) => s + e.excINSS, 0)
  return `${ano}: R$ ${v.toFixed(2)}`
}).join(' | ')}

Retorne SOMENTE um JSON com este schema (sem markdown):
{
  "numero": "LAU-AAAA-NNN",
  "dataEmissao": "DD/MM/AAAA",
  "sumarioExecutivo": "3 frases resumindo os achados",
  "introducao": "2 parágrafos sobre objeto e escopo",
  "fundamentacaoLegal": "parágrafo citando Art. 28 Lei 8.212/1991, EC 103/2019, IN RFB 971/2009",
  "metodologia": "parágrafo sobre metodologia de auditoria",
  "achados": [{"titulo": string, "descricao": string}],
  "anosDetalhados": [{"ano": number, "narrativa": string}],
  "conclusao": "parágrafo conclusivo com recomendação de restituição",
  "recomendacoes": ["ação 1", "ação 2", "ação 3"]
}`

    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      max_tokens: 4096,
      temperature: 0.3,
      messages: [{ role: 'user', content: prompt }],
    })

    const raw = response.choices[0]?.message?.content ?? ''
    let laudo: LaudoData

    try {
      laudo = JSON.parse(raw)
    } catch {
      const start = raw.indexOf('{')
      const end = raw.lastIndexOf('}')
      laudo = JSON.parse(raw.slice(start, end + 1))
    }

    return NextResponse.json({ laudo })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Erro interno'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
