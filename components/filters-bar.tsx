"use client"

import { useEffect, useState } from "react"
import { Clock } from "lucide-react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { Cargo } from "@/lib/types"
import { ESTADOS } from "@/lib/types"
import { fetchMetricas } from "@/lib/api-client"

// Cidades disponíveis para cada estado (para filtro de prefeito)
const cidadesPorEstado: Record<string, string[]> = {
  SP: ["São Paulo", "Campinas", "Santos", "Ribeirão Preto"],
  RJ: ["Rio de Janeiro", "Niterói", "Petrópolis", "Nova Iguaçu"],
  MG: ["Belo Horizonte", "Uberlândia", "Juiz de Fora", "Contagem"],
  BA: ["Salvador", "Feira de Santana", "Vitória da Conquista"],
  PR: ["Curitiba", "Londrina", "Maringá", "Cascavel"],
  RS: ["Porto Alegre", "Caxias do Sul", "Pelotas", "Canoas"],
}

interface FiltersBarProps {
  cargoAtivo: Cargo
  estadoSelecionado: string
  cidadeSelecionada: string
  onEstadoChange: (estado: string) => void
  onCidadeChange: (cidade: string) => void
}

export function FiltersBar({
  cargoAtivo,
  estadoSelecionado,
  cidadeSelecionada,
  onEstadoChange,
  onCidadeChange,
}: FiltersBarProps) {
  const isPresidente = cargoAtivo === "Presidente"
  const isPrefeito = cargoAtivo === "Prefeito"
  const cidadesDisponiveis = cidadesPorEstado[estadoSelecionado] || []
  const [ultimaAtualizacao, setUltimaAtualizacao] = useState<string | null>(null)

  useEffect(() => {
    fetchMetricas()
      .then((m) => setUltimaAtualizacao(m.ultimaAtualizacao))
      .catch(() => {})
  }, [])

  const formatarTimestamp = (iso: string | null) => {
    if (!iso) return "Sem dados ainda"
    const data = new Date(iso)
    const agora = new Date()
    const diffMs = agora.getTime() - data.getTime()
    const diffMin = Math.floor(diffMs / 60000)

    if (diffMin < 1) return "Agora"
    if (diffMin < 60) return `Há ${diffMin} min`

    const diffHoras = Math.floor(diffMin / 60)
    if (diffHoras < 24) return `Há ${diffHoras}h`

    return data.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  return (
    <div className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3 lg:px-6">
        <div className="flex flex-wrap items-center gap-3">
          <Select
            value={isPresidente ? "" : estadoSelecionado}
            onValueChange={onEstadoChange}
            disabled={isPresidente}
          >
            <SelectTrigger className="w-[160px] bg-white text-slate-700">
              <SelectValue placeholder="Estado (UF)" />
            </SelectTrigger>
            <SelectContent>
              {ESTADOS.map((uf) => (
                <SelectItem key={uf} value={uf}>
                  {uf}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {isPrefeito && (
            <Select
              value={cidadeSelecionada}
              onValueChange={onCidadeChange}
              disabled={!estadoSelecionado || cidadesDisponiveis.length === 0}
            >
              <SelectTrigger className="w-[180px] bg-white text-slate-700">
                <SelectValue placeholder="Cidade" />
              </SelectTrigger>
              <SelectContent>
                {cidadesDisponiveis.map((cidade) => (
                  <SelectItem key={cidade} value={cidade}>
                    {cidade}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>

        <div className="ml-auto flex items-center gap-1.5 text-xs text-slate-400">
          <Clock className="h-3.5 w-3.5" />
          <span>Atualizado: {formatarTimestamp(ultimaAtualizacao)}</span>
        </div>
      </div>
    </div>
  )
}
