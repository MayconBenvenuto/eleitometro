// ============================================
// API Client - Funções para chamar as APIs do backend
// ============================================

import type {
  CandidatoResponse,
  NoticiaResponse,
  EvolucaoSentimentoResponse,
  MetricasResponse,
  Cargo,
} from "./types"

const BASE_URL = typeof window !== "undefined" ? "" : process.env.NEXT_PUBLIC_BASE_URL || ""

async function apiFetch<T>(url: string): Promise<T> {
  const response = await fetch(`${BASE_URL}${url}`, {
    cache: "no-store",
  })

  if (!response.ok) {
    throw new Error(`API Error ${response.status}: ${response.statusText}`)
  }

  return response.json()
}

export async function fetchCandidatos(params: {
  cargo?: Cargo
  estado?: string
  cidade?: string
}): Promise<CandidatoResponse[]> {
  const searchParams = new URLSearchParams()

  if (params.cargo) searchParams.set("cargo", params.cargo)
  if (params.estado) searchParams.set("estado", params.estado)
  if (params.cidade) searchParams.set("cidade", params.cidade)

  const query = searchParams.toString()
  return apiFetch<CandidatoResponse[]>(`/api/candidatos${query ? `?${query}` : ""}`)
}

export async function fetchNoticias(params?: {
  candidatoId?: string
  limite?: number
  offset?: number
}): Promise<NoticiaResponse[]> {
  const searchParams = new URLSearchParams()

  if (params?.candidatoId) searchParams.set("candidatoId", params.candidatoId)
  if (params?.limite) searchParams.set("limite", String(params.limite))
  if (params?.offset) searchParams.set("offset", String(params.offset))

  const query = searchParams.toString()
  return apiFetch<NoticiaResponse[]>(`/api/noticias${query ? `?${query}` : ""}`)
}

export async function fetchEvolucaoSentimento(params?: {
  candidatoId?: string
  dias?: number
}): Promise<EvolucaoSentimentoResponse[]> {
  const searchParams = new URLSearchParams()

  if (params?.candidatoId) searchParams.set("candidatoId", params.candidatoId)
  if (params?.dias) searchParams.set("dias", String(params.dias))

  const query = searchParams.toString()
  return apiFetch<EvolucaoSentimentoResponse[]>(`/api/sentimento/evolucao${query ? `?${query}` : ""}`)
}

export async function fetchMetricas(): Promise<MetricasResponse> {
  return apiFetch<MetricasResponse>("/api/metricas")
}

export async function triggerColeta(): Promise<{
  success: boolean
  candidatosProcessados: number
  noticiasColetadas: number
  noticiasNovas: number
  noticiasAnalisadas: number
  erros: string[]
}> {
  const response = await fetch("/api/cron/coletar", {
    method: "POST",
    cache: "no-store",
  })

  if (!response.ok) {
    throw new Error(`Erro na coleta: ${response.statusText}`)
  }

  return response.json()
}
