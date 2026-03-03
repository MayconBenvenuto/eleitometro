// ============================================
// Tipos compartilhados entre frontend e backend
// ============================================

export type Cargo = "Presidente" | "Governador" | "Senador/Deputado" | "Prefeito"

export type Sentimento = "POSITIVO" | "NEGATIVO" | "NEUTRO"

export type Tendencia = "up" | "down" | "stable"

export type OrigemNoticia = "NEWS_API" | "GOOGLE_RSS"

// ---------- Respostas da API ----------

export interface CandidatoResponse {
  id: string
  nome: string
  partido: string
  cargo: Cargo
  estado: string | null
  cidade: string | null
  fotoUrl: string | null
  score: number
  sentimento: {
    positivo: number
    neutro: number
    negativo: number
  }
  tendencia: Tendencia
  variacao: number
  noticiasProcessadas: number
}

export interface NoticiaResponse {
  id: string
  titulo: string
  descricao: string | null
  url: string
  fonte: string
  imagemUrl: string | null
  publicadaEm: string
  sentimento: Sentimento | null
  scoreConfianca: number | null
  candidatoNome: string | null
}

export interface EvolucaoSentimentoResponse {
  dia: string
  positivo: number
  neutro: number
  negativo: number
}

export interface MetricasResponse {
  noticiasHoje: number
  noticiasTotal: number
  mencoesTotais: number
  candidatosMonitorados: number
  ultimaAtualizacao: string | null
}

// ---------- Dados de referência ----------

export const CARGOS: Cargo[] = ["Presidente", "Governador", "Senador/Deputado", "Prefeito"]

export const ESTADOS = [
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO",
  "MA", "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI",
  "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO",
] as const

export type UF = typeof ESTADOS[number]
