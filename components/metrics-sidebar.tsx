"use client"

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
import { noticias, evolucaoSentimento } from "@/lib/mock-data"

export function MetricsSidebar() {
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
              <p className="text-2xl font-bold tabular-nums text-blue-950">
                1.247
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                Noticias processadas hoje
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <p className="text-2xl font-bold tabular-nums text-blue-950">
                18.4k
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                Mencoes totais
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Evolucao do Sentimento */}
      <Card className="border-slate-100 shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold text-slate-900">
            Evolucao do Sentimento (7 dias)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={evolucaoSentimento}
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
        </CardContent>
      </Card>

      {/* Ultimas Noticias */}
      <Card className="border-slate-100 shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Newspaper className="h-4 w-4 text-blue-950" />
            Ultimas Noticias Processadas
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-3">
            {noticias.map((noticia) => (
              <div
                key={noticia.id}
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
                    {noticia.veiculo}
                  </span>
                  <span className="text-xs text-slate-300">{"/"}</span>
                  <span className="text-xs text-slate-400">
                    {noticia.tempo}
                  </span>
                  <Badge
                    variant="secondary"
                    className={
                      noticia.classificacao === "Positiva"
                        ? "ml-auto bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "ml-auto bg-rose-50 text-rose-700 border-rose-200"
                    }
                  >
                    {noticia.classificacao}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
