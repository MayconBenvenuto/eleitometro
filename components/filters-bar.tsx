"use client"

import { Clock } from "lucide-react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { Cargo } from "@/lib/mock-data"
import { estados, cidades } from "@/lib/mock-data"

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
  const cidadesDisponiveis = cidades[estadoSelecionado] || []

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
              {estados.map((uf) => (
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
          <span>Atualizado: Hoje, 10:00</span>
        </div>
      </div>
    </div>
  )
}
