import { auth } from '@clerk/nextjs/server'
import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'
import pdfParse from 'pdf-parse'
import { buildAnalise, calcTotais } from '@/lib/inss'
import type { CnisData, CnisVinculo } from '@/types/cnis'

export const runtime = 'nodejs'
export const maxDuration = 120

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
const MODEL  = 'gpt-4o-mini'

// Chunk pequeno garante que o output caiba em 4096 tokens
const CHUNK_SIZE = 12_000

// ─── Retry automático com backoff ─────────────────────────────────────────────
async function withRetry<T>(fn: () => Promise<T>, retries = 4): Promise<T> {
  for (let i = 0; i <= retries; i++) {
    try { return await fn() }
    catch (e: unknown) {
      const msg = e instanceof Error ? e.message : ''
      const isRate = msg.includes('429') || msg.includes('Rate limit')
      if (isRate && i < retries) {
        const wait = (i + 1) * 4000
        console.log(`Rate limit — retry ${i + 1} em ${wait}ms`)
        await new Promise(r => setTimeout(r, wait))
      } else throw e
    }
  }
  throw new Error('Max retries')
}

// ─── Repara JSON truncado de forma agressiva ───────────────────────────────────
function safeParseJson(raw: string): Record<string, unknown> {
  // Remove markdown
  let s = raw.trim().replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim()

  // Tenta parse direto
  try { return JSON.parse(s) } catch { /* continua */ }

  // Encontra o objeto JSON principal
  const objStart = s.indexOf('{')
  if (objStart === -1) return {}
  s = s.slice(objStart)

  // Remove trailing commas
  s = s.replace(/,\s*([}\]])/g, '$1')

  // Fecha strings abertas (truncadas no meio de um string)
  if ((s.match(/"/g)?.length ?? 0) % 2 !== 0) s += '"'

  // Fecha arrays e objetos na ordem inversa
  const stack: string[] = []
  let inStr = false
  let esc = false
  for (const c of s) {
    if (esc) { esc = false; continue }
    if (c === '\\' && inStr) { esc = true; continue }
    if (c === '"') { inStr = !inStr; continue }
    if (!inStr) {
      if (c === '{') stack.push('}')
      else if (c === '[') stack.push(']')
      else if (c === '}' || c === ']') stack.pop()
    }
  }
  // Fecha o que ficou aberto
  while (stack.length) s += stack.pop()

  try { return JSON.parse(s) } catch { return {} }
}

// ─── Chamada OpenAI com retry e parse seguro ───────────────────────────────────
async function ask(system: string, user: string): Promise<Record<string, unknown>> {
  return withRetry(async () => {
    const res = await openai.chat.completions.create({
      model: MODEL,
      max_tokens: 4096,
      temperature: 0,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: system },
        { role: 'user',   content: user.slice(0, 50_000) },
      ],
    })
    const raw = res.choices[0]?.message?.content ?? '{}'
    const result = safeParseJson(raw)
    console.log(`  finish_reason: ${res.choices[0]?.finish_reason} | chars: ${raw.length}`)
    return result
  })
}

// ─── Divide em chunks sem quebrar datas no meio ───────────────────────────────
function chunks(text: string): string[] {
  if (text.length <= CHUNK_SIZE) return [text]
  const result: string[] = []
  const breaks = ['\n\nCódigo Emp', '\n\nSeq.', '\n\nRelações', '\n\n\n']
  let start = 0
  while (start < text.length) {
    let end = Math.min(start + CHUNK_SIZE, text.length)
    if (end < text.length) {
      for (const b of breaks) {
        const pos = text.lastIndexOf(b, end)
        if (pos > start + CHUNK_SIZE * 0.3) { end = pos; break }
      }
    }
    result.push(text.slice(start, end))
    start = Math.max(start + 1, end - 200)
  }
  return result
}

// ─── Prompts ──────────────────────────────────────────────────────────────────
const META_PROMPT = `Especialista CNIS Brasil. Extraia metadados (SEM remunerações).
JSON: {"titular":{"nome":"","cpf":"","nit":"","dataNascimento":"","nomeMae":""},"vinculos":[{"seq":1,"cnpj":"","empresa":"","tipoFiliado":"","dataInicio":"","dataFim":"","indicadores":[]}],"beneficios":[{"seq":1,"nb":"","especie":"","dataInicio":"","dataFim":"","situacao":""}]}
- NÃO inclua "remuneracoes"
- Benefícios → array "beneficios"
- Cooperativas e Recolhimentos → array "vinculos"
- Para AGRUPAMENTO: CNPJ do estabelecimento
- Retorne SOMENTE JSON`

const REMUN_PROMPT = `Especialista CNIS Brasil. Extraia APENAS remunerações deste trecho.
JSON: {"r":[{"s":1,"c":"MM/YYYY","v":1234.56}]}
- s = seq do vínculo
- c = competência "MM/YYYY"
- v = valor decimal (1.380,66 → 1380.66)
- Para COOPERATIVA: valor da coluna Remuneração
- Para RECOLHIMENTO: "Salário Contribuição" (não a contribuição paga)
- Retorne SOMENTE JSON`

// ─── Converte valor que pode vir como string ───────────────────────────────────
function toNum(v: unknown): number {
  if (typeof v === 'number') return v
  if (typeof v === 'string') return parseFloat(v.replace(/\./g, '').replace(',', '.')) || 0
  return 0
}

// ─── HANDLER ──────────────────────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

  try {
    const form = await req.formData()
    const file = form.get('file') as File | null
    if (!file) return NextResponse.json({ error: 'PDF obrigatório' }, { status: 400 })
    if (file.size > 50 * 1024 * 1024) return NextResponse.json({ error: 'Máximo 50MB' }, { status: 400 })

    // Extrai texto do PDF
    const buf  = Buffer.from(await file.arrayBuffer())
    const pdf  = await pdfParse(buf)
    const text = pdf.text.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, ' ').replace(/\s{4,}/g, '\n\n').trim()
    console.log(`PDF: ${pdf.numpages} págs | ${text.length} chars`)

    // ── Passo 1: metadados (1 chamada pequena) ────────────────────────────────
    const meta = await ask(META_PROMPT, text.slice(0, 25_000))
    const vinculos: CnisVinculo[] = ((meta.vinculos ?? []) as CnisVinculo[]).map(v => ({ ...v, remuneracoes: [] }))
    console.log(`Metadados: ${vinculos.length} vínculos`)

    // ── Passo 2: remunerações em chunks PEQUENOS sequenciais ──────────────────
    const chunkList = chunks(text)
    console.log(`Chunks: ${chunkList.length} (${CHUNK_SIZE} chars cada)`)

    const remMap = new Map<number, { competencia: string; valor: number; indicadores: string[] }[]>()

    for (let i = 0; i < chunkList.length; i++) {
      console.log(`  Chunk ${i + 1}/${chunkList.length}...`)
      const res = await ask(REMUN_PROMPT, chunkList[i])

      type RemEntry = { s?: number; c?: string; v?: unknown }
      for (const item of ((res.r ?? []) as RemEntry[])) {
        const seq = Number(item.s)
        const comp = String(item.c ?? '').trim()
        const val  = toNum(item.v)
        if (!seq || !comp.match(/^\d{2}\/\d{4}$/) || val <= 0 || val > 200_000) continue
        if (!remMap.has(seq)) remMap.set(seq, [])
        remMap.get(seq)!.push({ competencia: comp, valor: val, indicadores: [] })
      }

      // Pausa entre chunks para respeitar rate limit
      if (i < chunkList.length - 1) await new Promise(r => setTimeout(r, 2000))
    }

    // Aplica e deduplica remunerações
    for (const v of vinculos) {
      const rems = remMap.get(v.seq) ?? []
      const seen = new Set<string>()
      v.remuneracoes = rems.filter(r => {
        const key = `${r.competencia}|${r.valor}`
        if (seen.has(key)) return false
        seen.add(key)
        return true
      })
    }

    const cnis: CnisData = {
      titular:    (meta.titular ?? {}) as CnisData['titular'],
      vinculos,
      beneficios: (meta.beneficios ?? []) as CnisData['beneficios'],
    }
    const analise = buildAnalise(cnis.vinculos)
    const totais  = calcTotais(analise)

    const totalRems = vinculos.reduce((s, v) => s + v.remuneracoes.length, 0)
    console.log(`OK: ${vinculos.length} vínculos | ${totalRems} rems | ${analise.length} competências`)

    return NextResponse.json({ cnis, analise, totais })
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Erro interno'
    console.error('parse-cnis:', msg)
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
