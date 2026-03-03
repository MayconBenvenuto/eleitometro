"use client"

import { useState, useEffect, useCallback } from "react"
import { Activity, RefreshCw } from "lucide-react"
import { DashboardHeader } from "@/components/dashboard-header"
import { FiltersBar } from "@/components/filters-bar"
import { CandidateCard } from "@/components/candidate-card"
import { MetricsSidebar } from "@/components/metrics-sidebar"
import { fetchCandidatos } from "@/lib/api-client"
import type { Cargo, CandidatoResponse } from "@/lib/types"
import { Button } from "@/components/ui/button"

export default function Home() {
  const [cargoAtivo, setCargoAtivo] = useState<Cargo>("Presidente")
  const [estadoSelecionado, setEstadoSelecionado] = useState("")
  const [cidadeSelecionada, setCidadeSelecionada] = useState("")
  const [candidatos, setCandidatos] = useState<CandidatoResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const carregarCandidatos = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchCandidatos({
        cargo: cargoAtivo,
        estado: estadoSelecionado || undefined,
        cidade: cidadeSelecionada || undefined,
      })
      setCandidatos(data)
    } catch (err) {
      console.error("Erro ao carregar candidatos:", err)
      setError("Não foi possível carregar os candidatos. Verifique a conexão com o banco de dados.")
      setCandidatos([])
    } finally {
      setLoading(false)
    }
  }, [cargoAtivo, estadoSelecionado, cidadeSelecionada])

  useEffect(() => {
    carregarCandidatos()
  }, [carregarCandidatos])

  const handleCargoChange = (cargo: Cargo) => {
    setCargoAtivo(cargo)
    if (cargo === "Presidente") {
      setEstadoSelecionado("")
      setCidadeSelecionada("")
    }
  }

  const handleEstadoChange = (estado: string) => {
    setEstadoSelecionado(estado)
    setCidadeSelecionada("")
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <DashboardHeader
        cargoAtivo={cargoAtivo}
        onCargoChange={handleCargoChange}
      />
      <FiltersBar
        cargoAtivo={cargoAtivo}
        estadoSelecionado={estadoSelecionado}
        cidadeSelecionada={cidadeSelecionada}
        onEstadoChange={handleEstadoChange}
        onCidadeChange={setCidadeSelecionada}
      />

      <main className="mx-auto max-w-7xl px-4 py-6 lg:px-6">
        <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
          {/* Left Column - Candidate Ranking */}
          <section>
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-blue-950" />
                <h2 className="text-lg font-semibold text-blue-950">
                  {"Termômetro Eleitoral"} &mdash; {cargoAtivo}
                </h2>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={carregarCandidatos}
                disabled={loading}
                className="gap-1.5 text-slate-500"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
                <span className="hidden sm:inline">Atualizar</span>
              </Button>
            </div>

            {/* Loading State */}
            {loading && (
              <div className="flex flex-col gap-3">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="flex items-center gap-4 rounded-xl border border-slate-100 bg-white p-4 shadow-sm animate-pulse"
                  >
                    <div className="h-8 w-8 rounded-full bg-slate-200" />
                    <div className="h-11 w-11 rounded-full bg-slate-200" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 w-40 rounded bg-slate-200" />
                      <div className="h-2 w-full rounded-full bg-slate-200" />
                      <div className="h-3 w-24 rounded bg-slate-200" />
                    </div>
                    <div className="h-8 w-12 rounded bg-slate-200" />
                  </div>
                ))}
              </div>
            )}

            {/* Error State */}
            {error && !loading && (
              <div className="flex h-40 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-rose-200 bg-rose-50">
                <p className="text-sm text-rose-600">{error}</p>
                <Button variant="outline" size="sm" onClick={carregarCandidatos}>
                  Tentar novamente
                </Button>
              </div>
            )}

            {/* Candidate Cards */}
            {!loading && !error && (
              <div className="flex flex-col gap-3">
                {candidatos.map((candidato, index) => (
                  <CandidateCard
                    key={candidato.id}
                    candidato={candidato}
                    posicao={index + 1}
                  />
                ))}
              </div>
            )}

            {!loading && !error && candidatos.length === 0 && (
              <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white">
                <p className="text-sm text-slate-400">
                  Nenhum candidato encontrado para este filtro.
                  {!estadoSelecionado && cargoAtivo !== "Presidente" && (
                    <span className="block mt-1">Selecione um estado para ver os candidatos.</span>
                  )}
                </p>
              </div>
            )}

            {/* Legend */}
            {!loading && candidatos.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-4 rounded-lg border border-slate-100 bg-white px-4 py-3">
                <p className="text-xs font-medium text-slate-500">Legenda:</p>
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <span className="inline-block h-2.5 w-2.5 rounded-full bg-emerald-500" />
                  Sentimento Positivo
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <span className="inline-block h-2.5 w-2.5 rounded-full bg-slate-300" />
                  Sentimento Neutro
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <span className="inline-block h-2.5 w-2.5 rounded-full bg-rose-500" />
                  Sentimento Negativo
                </div>
              </div>
            )}
          </section>

          {/* Right Column - Metrics */}
          <aside>
            <MetricsSidebar candidatoLiderId={candidatos[0]?.id} />
          </aside>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-8 border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-4 lg:px-6">
          <p className="text-center text-xs text-slate-400">
            Eleitômetro &mdash; Análise de sentimento eleitoral baseada em inteligência artificial.
          </p>
        </div>
      </footer>
    </div>
  )
}
