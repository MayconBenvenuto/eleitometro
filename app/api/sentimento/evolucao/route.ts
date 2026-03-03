// GET /api/sentimento/evolucao?candidatoId=xxx&dias=7
// Retorna série temporal de sentimento para o gráfico

import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import type { EvolucaoSentimentoResponse } from "@/lib/types"

const DIAS_SEMANA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"]

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const candidatoId = searchParams.get("candidatoId")
    const dias = parseInt(searchParams.get("dias") || "7", 10)

    const dataInicio = new Date()
    dataInicio.setDate(dataInicio.getDate() - dias)
    dataInicio.setHours(0, 0, 0, 0)

    if (candidatoId) {
      // Evolução de um candidato específico
      const historico = await prisma.scoreHistorico.findMany({
        where: {
          candidatoId,
          data: { gte: dataInicio },
        },
        orderBy: { data: "asc" },
      })

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const resultado: EvolucaoSentimentoResponse[] = historico.map((h: any) => ({
        dia: DIAS_SEMANA[new Date(h.data).getDay()],
        positivo: Math.round(h.sentimentoPositivo),
        neutro: Math.round(h.sentimentoNeutro),
        negativo: Math.round(h.sentimentoNegativo),
      }))

      return NextResponse.json(resultado)
    }

    // Se não tiver candidatoId, agregar todos os candidatos
    const historico = await prisma.scoreHistorico.findMany({
      where: {
        data: { gte: dataInicio },
      },
      orderBy: { data: "asc" },
    })

    // Agrupar por data
    const porData = new Map<string, { pos: number; neu: number; neg: number; count: number }>()

    for (const h of historico) {
      const dataStr = new Date(h.data).toISOString().split("T")[0]
      const existing = porData.get(dataStr) || { pos: 0, neu: 0, neg: 0, count: 0 }
      existing.pos += h.sentimentoPositivo
      existing.neu += h.sentimentoNeutro
      existing.neg += h.sentimentoNegativo
      existing.count++
      porData.set(dataStr, existing)
    }

    const resultado: EvolucaoSentimentoResponse[] = []
    for (const [dataStr, vals] of porData) {
      resultado.push({
        dia: DIAS_SEMANA[new Date(dataStr + "T12:00:00").getDay()],
        positivo: Math.round(vals.pos / vals.count),
        neutro: Math.round(vals.neu / vals.count),
        negativo: Math.round(vals.neg / vals.count),
      })
    }

    return NextResponse.json(resultado)
  } catch (error) {
    console.error("[API /sentimento/evolucao] Erro:", error)
    return NextResponse.json(
      { error: "Erro ao buscar evolução de sentimento" },
      { status: 500 }
    )
  }
}
