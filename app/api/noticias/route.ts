// GET /api/noticias?candidatoId=xxx&limite=10&offset=0
// Retorna notícias processadas com classificação de sentimento

import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import type { NoticiaResponse } from "@/lib/types"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const candidatoId = searchParams.get("candidatoId")
    const limite = parseInt(searchParams.get("limite") || "10", 10)
    const offset = parseInt(searchParams.get("offset") || "0", 10)

    // Buscar notícias com sentimento
    const where: Record<string, unknown> = {}

    if (candidatoId) {
      where.candidatos = {
        some: { candidatoId },
      }
    }

    const noticias = await prisma.noticia.findMany({
      where,
      include: {
        candidatos: {
          include: { candidato: true },
          take: 1,
        },
      },
      orderBy: { publicadaEm: "desc" },
      take: Math.min(limite, 50),
      skip: offset,
    })

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const resultado: NoticiaResponse[] = noticias.map((n: any) => {
      const associacao = n.candidatos[0]
      return {
        id: n.id,
        titulo: n.titulo,
        descricao: n.descricao,
        url: n.url,
        fonte: n.fonte,
        imagemUrl: n.imagemUrl,
        publicadaEm: n.publicadaEm.toISOString(),
        sentimento: associacao?.sentimento ?? null,
        scoreConfianca: associacao?.scoreConfianca ?? null,
        candidatoNome: associacao?.candidato?.nome ?? null,
      }
    })

    return NextResponse.json(resultado)
  } catch (error) {
    console.error("[API /noticias] Erro:", error)
    return NextResponse.json(
      { error: "Erro ao buscar notícias" },
      { status: 500 }
    )
  }
}
