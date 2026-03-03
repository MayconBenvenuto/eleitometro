"use client"

import { useEffect, useState } from "react"
import { Newspaper, Database, ExternalLink } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts"
import { fetchMetricas, fetchNoticias, fetchEvolucaoSentimento } from "@/lib/api-client"
import type {
  MetricasResponse,
  NoticiaResponse,
  EvolucaoSentimentoResponse,
} from "@/lib/types"

interface MetricsSidebarProps {
  candidatoLiderId?: string
}

export function MetricsSidebar({ candidatoLiderId }: MetricsSidebarProps) {
  const [metricas, setMetricas] = useState<MetricasResponse | null>(null)
  const [noticias, setNoticias] = useState<NoticiaResponse[]>([])
  const [evolucao, setEvolucao] = useState<EvolucaoSentimentoResponse[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function carregarDados() {
      setLoading(true)
      try {
        const [metricasData, noticiasData, evolucaoData] = await Promise.all([
          fetchMetricas().catch(() => null),
          fetchNoticias({ limite: 4 }).catch(() => []),
          fetchEvolucaoSentimento({
            candidatoId: candidatoLiderId,
            dias: 7,
          }).catch(() => []),
        ])
        setMetricas(metricasData)
        setNoticias(noticiasData)
        setEvolucao(evolucaoData)
      } catch (err) {
        console.error("Erro ao carregar métricas:", err)
      } finally {
        setLoading(false)
      }
    }
    carregarDados()
  }, [candidatoLiderId])

  const formatarNumero = (n: number) => {
    if (n >= 1000) return `${(n / 1000).toFixed(1)}k`
    return String(n)
  }

  const sentimentoLabel = (s: string | null) => {
    if (s === "POSITIVO") return "Positiva"
    if (s === "NEGATIVO") return "Negativa"
    return "Neutra"
  }

  const tempoRelativo = (dataIso: string) => {
    const agora = new Date()
    const data = new Date(dataIso)
    const diffMs = agora.getTime() - data.getTime()
    const diffHoras = Math.floor(diffMs / (1000 * 60 * 60))
    const diffDias = Math.floor(diffHoras / 24)

    if (diffHoras < 1) return "Agora"
    if (diffHoras < 24) return `Há ${diffHoras}h`
    if (diffDias < 7) return `Há ${diffDias}d`
    return data.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })
  }
  return (
    <div className="flex flex-col gap-4">
      {/* Volume de Dados */}
      <Card className="border-slate-100 shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Database className="h-4 w-4 text-blue-950" />
            Volume de Dados Analisados
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-lg bg-slate-50 p-3">
              {loading ? (
                <div className="h-8 w-16 animate-pulse rounded bg-slate-200" />
              ) : (
                <p className="text-2xl font-bold tabular-nums text-blue-950">
                  {formatarNumero(metricas?.noticiasTotal ?? 0)}
                </p>
              )}
              <p className="mt-0.5 text-xs text-slate-500">
                Notícias processadas
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              {loading ? (
                <div className="h-8 w-16 animate-pulse rounded bg-slate-200" />
              ) : (
                <p className="text-2xl font-bold tabular-nums text-blue-950">
                  {formatarNumero(metricas?.mencoesTotais ?? 0)}
                </p>
              )}
              <p className="mt-0.5 text-xs text-slate-500">
                Menções totais
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Evolução do Sentimento */}
      <Card className="border-slate-100 shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold text-slate-900">
            Evolução do Sentimento (7 dias)
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="h-52 w-full animate-pulse rounded bg-slate-100" />
          ) : evolucao.length > 0 ? (
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={evolucao}
                  margin={{ top: 5, right: 5, left: -20, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="dia"
                    tick={{ fontSize: 11, fill: "#94a3b8" }}
                    axisLine={{ stroke: "#e2e8f0" }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: "#94a3b8" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#fff",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                      fontSize: "12px",
                      boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)",
                    }}
                  />
                  <Legend
                    wrapperStyle={{ fontSize: "11px", paddingTop: "8px" }}
                  />
                  <Line
                    type="monotone"
                    dataKey="positivo"
                    name="Positivo"
                    stroke="#10b981"
                    strokeWidth={2}
                    dot={{ r: 3, fill: "#10b981" }}
                    activeDot={{ r: 5 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="negativo"
                    name="Negativo"
                    stroke="#f43f5e"
                    strokeWidth={2}
                    dot={{ r: 3, fill: "#f43f5e" }}
                    activeDot={{ r: 5 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="neutro"
                    name="Neutro"
                    stroke="#94a3b8"
                    strokeWidth={2}
                    dot={{ r: 3, fill: "#94a3b8" }}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex h-52 items-center justify-center text-sm text-slate-400">
              Execute uma coleta para ver dados de evolução.
            </div>
          )}
        </CardContent>
      </Card>

      {/* Últimas Notícias */}
      <Card className="border-slate-100 shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Newspaper className="h-4 w-4 text-blue-950" />
            Últimas Notícias Processadas
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex flex-col gap-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse space-y-2 rounded-lg border border-slate-100 p-3">
                  <div className="h-4 w-full rounded bg-slate-200" />
                  <div className="h-3 w-24 rounded bg-slate-200" />
                </div>
              ))}
            </div>
          ) : noticias.length > 0 ? (
            <div className="flex flex-col gap-3">
              {noticias.map((noticia) => (
                <a
                  key={noticia.id}
                  href={noticia.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col gap-1.5 rounded-lg border border-slate-100 p-3 transition-colors hover:bg-slate-50"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm leading-snug font-medium text-slate-800 line-clamp-2">
                      {noticia.titulo}
                    </p>
                    <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-300 transition-colors group-hover:text-slate-500" />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400">
                      {noticia.fonte}
                    </span>
                    <span className="text-xs text-slate-300">{"/"}</span>
                    <span className="text-xs text-slate-400">
                      {tempoRelativo(noticia.publicadaEm)}
                    </span>
                    <Badge
                      variant="secondary"
                      className={
                        noticia.sentimento === "POSITIVO"
                          ? "ml-auto bg-emerald-50 text-emerald-700 border-emerald-200"
                          : noticia.sentimento === "NEGATIVO"
                            ? "ml-auto bg-rose-50 text-rose-700 border-rose-200"
                            : "ml-auto bg-slate-50 text-slate-600 border-slate-200"
                      }
                    >
                      {sentimentoLabel(noticia.sentimento)}
                    </Badge>
                  </div>
                </a>
              ))}
            </div>
          ) : (
            <div className="flex h-24 items-center justify-center text-sm text-slate-400">
              Nenhuma notícia processada ainda.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
