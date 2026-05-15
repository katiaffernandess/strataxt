export type Json = string | number | boolean | null | { [key: string]: Json } | Json[]

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          clerk_id: string
          email: string
          nome: string | null
          plano: string
          criado_em: string
        }
        Insert: {
          id?: string
          clerk_id: string
          email: string
          nome?: string | null
          plano?: string
          criado_em?: string
        }
        Update: {
          email?: string
          nome?: string | null
          plano?: string
        }
      }
      analises: {
        Row: {
          id: string
          user_id: string
          nome_titular: string | null
          cpf_hash: string | null
          total_excesso: number | null
          total_indebito: number | null
          competencias_analisadas: number | null
          status: 'processando' | 'concluida' | 'erro'
          criado_em: string
          atualizado_em: string
        }
        Insert: {
          id?: string
          user_id: string
          nome_titular?: string | null
          cpf_hash?: string | null
          total_excesso?: number | null
          total_indebito?: number | null
          competencias_analisadas?: number | null
          status?: 'processando' | 'concluida' | 'erro'
        }
        Update: {
          nome_titular?: string | null
          total_excesso?: number | null
          total_indebito?: number | null
          competencias_analisadas?: number | null
          status?: 'processando' | 'concluida' | 'erro'
          atualizado_em?: string
        }
      }
      resultados: {
        Row: {
          id: string
          analise_id: string
          payload: Json
          versao: number
          criado_em: string
        }
        Insert: {
          id?: string
          analise_id: string
          payload: Json
          versao?: number
        }
        Update: {
          payload?: Json
        }
      }
      arquivos: {
        Row: {
          id: string
          analise_id: string
          user_id: string
          tipo: 'cnis_pdf' | 'laudo_html' | 'planilha_xlsx'
          storage_path: string
          nome_original: string
          tamanho_bytes: number | null
          criado_em: string
        }
        Insert: {
          id?: string
          analise_id: string
          user_id: string
          tipo: 'cnis_pdf' | 'laudo_html' | 'planilha_xlsx'
          storage_path: string
          nome_original: string
          tamanho_bytes?: number | null
        }
        Update: never
      }
      selic_mensal: {
        Row: {
          competencia: string
          taxa: number
          fonte: string
        }
        Insert: {
          competencia: string
          taxa: number
          fonte?: string
        }
        Update: {
          taxa?: number
        }
      }
      teto_inss: {
        Row: {
          ano: number
          valor: number
          portaria: string | null
        }
        Insert: {
          ano: number
          valor: number
          portaria?: string | null
        }
        Update: {
          valor?: number
          portaria?: string | null
        }
      }
    }
  }
}
