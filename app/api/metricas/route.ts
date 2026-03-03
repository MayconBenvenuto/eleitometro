// GET /api/metricas
// Retorna métricas gerais do dashboard

import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import type { MetricasResponse } from "@/lib/types"

export async function GET() {
  try {
    const hoje = new Date()
    hoje.setHours(0, 0, 0, 0)

    // Contar notícias coletadas hoje
    const noticiasHoje = await prisma.noticia.count({
      where: { coletadaEm: { gte: hoje } },
    })

    // Total de notícias
    const noticiasTotal = await prisma.noticia.count()

    // Total de menções (associações notícia-candidato)
    const mencoesTotais = await prisma.noticiaCandidato.count()

    // Total de candidatos monitorados
    const candidatosMonitorados = await prisma.candidato.count({
      where: { ativo: true },
    })

    // Última notícia coletada
    const ultimaNoticia = await prisma.noticia.findFirst({
      orderBy: { coletadaEm: "desc" },
      select: { coletadaEm: true },
    })

    const resultado: MetricasResponse = {
      noticiasHoje,
      noticiasTotal,
      mencoesTotais,
      candidatosMonitorados,
      ultimaAtualizacao: ultimaNoticia?.coletadaEm?.toISOString() ?? null,
    }

    return NextResponse.json(resultado)
  } catch (error) {
    console.error("[API /metricas] Erro:", error)
    return NextResponse.json(
      { error: "Erro ao buscar métricas" },
      { status: 500 }
    )
  }
}
