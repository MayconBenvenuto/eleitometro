"use client"

import { useState } from "react"
import { Activity } from "lucide-react"
import { DashboardHeader } from "@/components/dashboard-header"
import { FiltersBar } from "@/components/filters-bar"
import { CandidateCard } from "@/components/candidate-card"
import { MetricsSidebar } from "@/components/metrics-sidebar"
import { candidatos, type Cargo } from "@/lib/mock-data"

export default function Home() {
  const [cargoAtivo, setCargoAtivo] = useState<Cargo>("Presidente")
  const [estadoSelecionado, setEstadoSelecionado] = useState("")
  const [cidadeSelecionada, setCidadeSelecionada] = useState("")

  const listaCandidatos = candidatos[cargoAtivo] || []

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
            <div className="mb-4 flex items-center gap-2">
              <Activity className="h-5 w-5 text-blue-950" />
              <h2 className="text-lg font-semibold text-blue-950">
                {"Termometro Eleitoral"} &mdash; {cargoAtivo}
              </h2>
            </div>
            <div className="flex flex-col gap-3">
              {listaCandidatos
                .sort((a, b) => b.score - a.score)
                .map((candidato, index) => (
                  <CandidateCard
                    key={candidato.id}
                    candidato={candidato}
                    posicao={index + 1}
                  />
                ))}
            </div>

            {listaCandidatos.length === 0 && (
              <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white">
                <p className="text-sm text-slate-400">
                  Nenhum candidato encontrado para este filtro.
                </p>
              </div>
            )}

            {/* Legend */}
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
          </section>

          {/* Right Column - Metrics */}
          <aside>
            <MetricsSidebar />
          </aside>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-8 border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-4 lg:px-6">
          <p className="text-center text-xs text-slate-400">
            Eleitometro &mdash; Analise de sentimento eleitoral baseada em inteligencia artificial. Dados meramente ilustrativos.
          </p>
        </div>
      </footer>
    </div>
  )
}
