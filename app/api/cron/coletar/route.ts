// POST /api/cron/coletar
// Endpoint de coleta automatizada chamado pelo Vercel Cron
// Protegido por CRON_SECRET

import { NextRequest, NextResponse } from "next/server"
import { executarColeta } from "@/lib/services/news-collector"

export const maxDuration = 300 // 5 minutos max (Vercel Pro)
export const dynamic = "force-dynamic"

export async function POST(request: NextRequest) {
  try {
    // Verificar autorização
    const authHeader = request.headers.get("authorization")
    const cronSecret = process.env.CRON_SECRET

    if (cronSecret && cronSecret !== "YOUR_CRON_SECRET_TOKEN") {
      if (authHeader !== `Bearer ${cronSecret}`) {
        return NextResponse.json(
          { error: "Não autorizado" },
          { status: 401 }
        )
      }
    }

    console.log("[CRON] Iniciando coleta automatizada...")
    const resultado = await executarColeta()

    return NextResponse.json({
      success: true,
      ...resultado,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error("[CRON] Erro na coleta:", error)
    return NextResponse.json(
      {
        error: "Erro na coleta",
        message: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    )
  }
}

// GET também funciona (para teste manual no browser)
export async function GET(request: NextRequest) {
  return POST(request)
}
