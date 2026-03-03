// GET /api/candidatos?cargo=Presidente&estado=SP&cidade=São Paulo
// Retorna candidatos com score atual, sentimento e tendência

import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import type { CandidatoResponse, Cargo } from "@/lib/types"

const CARGO_MAP: Record<Cargo, string> = {
  Presidente: "PRESIDENTE",
  Governador: "GOVERNADOR",
  "Senador/Deputado": "SENADOR_DEPUTADO",
  Prefeito: "PREFEITO",
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const cargo = searchParams.get("cargo") as Cargo | null
    const estado = searchParams.get("estado")
    const cidade = searchParams.get("cidade")

    // Construir filtro
    const where: Record<string, unknown> = { ativo: true }

    if (cargo && CARGO_MAP[cargo]) {
      where.cargo = CARGO_MAP[cargo]
    }

    if (estado) {
      where.estado = estado
    }

    if (cidade) {
      where.cidade = cidade
    }

    const candidatos = await prisma.candidato.findMany({
      where,
      include: {
        scoreHistorico: {
          orderBy: { data: "desc" },
          take: 2, // Hoje e ontem para calcular tendência
        },
        _count: {
          select: {
            noticias: {
              where: { sentimento: { not: null } },
            },
          },
        },
      },
    })

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const resultado: CandidatoResponse[] = candidatos.map((c: any) => {
      const scoreHoje = c.scoreHistorico[0]
      const scoreOntem = c.scoreHistorico[1]

      const score = scoreHoje?.score ?? 50
      const variacao = scoreHoje && scoreOntem
        ? Math.round((scoreHoje.score - scoreOntem.score) * 10) / 10
        : 0

      const tendencia = variacao > 0 ? "up" : variacao < 0 ? "down" : "stable"

      return {
        id: c.id,
        nome: c.nome,
        partido: c.partido,
        cargo: Object.entries(CARGO_MAP).find(
          ([, v]) => v === c.cargo
        )?.[0] as Cargo ?? "Presidente",
        estado: c.estado,
        cidade: c.cidade,
        fotoUrl: c.fotoUrl,
        score: Math.round(score),
        sentimento: {
          positivo: Math.round(scoreHoje?.sentimentoPositivo ?? 0),
          neutro: Math.round(scoreHoje?.sentimentoNeutro ?? 100),
          negativo: Math.round(scoreHoje?.sentimentoNegativo ?? 0),
        },
        tendencia,
        variacao: Math.abs(variacao),
        noticiasProcessadas: c._count.noticias,
      }
    })

    // Ordenar por score descendente
    resultado.sort((a, b) => b.score - a.score)

    return NextResponse.json(resultado)
  } catch (error) {
    console.error("[API /candidatos] Erro:", error)
    return NextResponse.json(
      { error: "Erro ao buscar candidatos" },
      { status: 500 }
    )
  }
}
