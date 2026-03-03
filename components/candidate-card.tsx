import { TrendingUp, TrendingDown, Minus } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"
import type { CandidatoResponse } from "@/lib/types"

interface CandidateCardProps {
  candidato: CandidatoResponse
  posicao: number
}

export function CandidateCard({ candidato, posicao }: CandidateCardProps) {
  const { nome, partido, score, sentimento, tendencia, variacao, fotoUrl } = candidato
  const iniciais = nome
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")

  const scoreColor =
    score >= 70
      ? "text-emerald-600"
      : score >= 50
        ? "text-blue-600"
        : score >= 35
          ? "text-amber-600"
          : "text-rose-600"

  return (
    <div className="flex items-center gap-4 rounded-xl border border-slate-100 bg-white p-4 shadow-sm transition-shadow hover:shadow-md">
      {/* Position */}
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm font-bold text-slate-500">
        {posicao}
      </div>

      {/* Avatar */}
      <Avatar className="h-11 w-11 shrink-0">
        {fotoUrl && <AvatarImage src={fotoUrl} alt={nome} />}
        <AvatarFallback className="bg-blue-950/10 text-sm font-semibold text-blue-950">
          {iniciais}
        </AvatarFallback>
      </Avatar>

      {/* Info */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate text-sm font-semibold text-slate-900">{nome}</p>
          <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-slate-500">
            {partido}
          </span>
        </div>

        {/* Sentiment Bar */}
        <div className="mt-2 flex h-2 w-full overflow-hidden rounded-full">
          <div
            className="bg-emerald-500 transition-all"
            style={{ width: `${sentimento.positivo}%` }}
            title={`Positivo: ${sentimento.positivo}%`}
          />
          <div
            className="bg-slate-300 transition-all"
            style={{ width: `${sentimento.neutro}%` }}
            title={`Neutro: ${sentimento.neutro}%`}
          />
          <div
            className="bg-rose-500 transition-all"
            style={{ width: `${sentimento.negativo}%` }}
            title={`Negativo: ${sentimento.negativo}%`}
          />
        </div>
        <div className="mt-1 flex items-center gap-3 text-[10px] text-slate-400">
          <span className="flex items-center gap-1">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
            {sentimento.positivo}%
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-slate-300" />
            {sentimento.neutro}%
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-rose-500" />
            {sentimento.negativo}%
          </span>
        </div>
      </div>

      {/* Score + Trend */}
      <div className="flex shrink-0 flex-col items-end gap-1">
        <p className={cn("text-2xl font-bold tabular-nums", scoreColor)}>
          {score}
        </p>
        <div
          className={cn(
            "flex items-center gap-0.5 text-xs font-medium",
            tendencia === "up"
              ? "text-emerald-600"
              : tendencia === "down"
                ? "text-rose-600"
                : "text-slate-400"
          )}
        >
          {tendencia === "up" ? (
            <TrendingUp className="h-3.5 w-3.5" />
          ) : tendencia === "down" ? (
            <TrendingDown className="h-3.5 w-3.5" />
          ) : (
            <Minus className="h-3.5 w-3.5" />
          )}
          <span>{variacao.toFixed(1)}%</span>
        </div>
      </div>
    </div>
  )
}
