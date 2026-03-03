// ============================================
// Serviço de análise de sentimento via HuggingFace
// Modelo: cardiffnlp/twitter-xlm-roberta-base-sentiment-multilingual
// Suporta português, gratuito via Inference API
// ============================================

type SentimentoLabel = "POSITIVO" | "NEGATIVO" | "NEUTRO"

interface HfResult {
  label: string
  score: number
}

interface SentimentoResult {
  sentimento: "POSITIVO" | "NEGATIVO" | "NEUTRO"
  confianca: number
}

const MODEL_ID = "cardiffnlp/twitter-xlm-roberta-base-sentiment-multilingual"
const API_URL = `https://api-inference.huggingface.co/models/${MODEL_ID}`

// Mapeamento dos labels do modelo para nosso enum
const LABEL_MAP: Record<string, SentimentoLabel> = {
  positive: "POSITIVO",
  negative: "NEGATIVO",
  neutral: "NEUTRO",
}

async function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function analisarSentimento(
  texto: string
): Promise<SentimentoResult> {
  const token = process.env.HUGGINGFACE_API_TOKEN
  if (!token || token === "YOUR_HUGGINGFACE_TOKEN") {
    // Fallback: análise básica com palavras-chave quando sem token
    return analiseSentimentoLocal(texto)
  }

  // Limitar o texto a 512 chars (limite do modelo)
  const textoTruncado = texto.slice(0, 512)

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        inputs: textoTruncado,
        options: { wait_for_model: true },
      }),
    })

    if (response.status === 503) {
      // Modelo carregando, esperar e tentar de novo
      console.log("[SENTIMENT] Modelo carregando, aguardando 20s...")
      await delay(20000)
      return analisarSentimento(texto)
    }

    if (response.status === 429) {
      // Rate limit, aguardar
      console.log("[SENTIMENT] Rate limit, aguardando 60s...")
      await delay(60000)
      return analisarSentimento(texto)
    }

    if (!response.ok) {
      console.error(`[SENTIMENT] Erro ${response.status}: ${await response.text()}`)
      return analiseSentimentoLocal(texto)
    }

    const data = await response.json()

    // O modelo retorna [[{label, score}, ...]]
    const results: HfResult[] = Array.isArray(data[0]) ? data[0] : data

    if (!results || results.length === 0) {
      return analiseSentimentoLocal(texto)
    }

    // Encontrar o label com maior score
    const melhor = results.reduce((prev, curr) =>
      curr.score > prev.score ? curr : prev
    )

    return {
      sentimento: LABEL_MAP[melhor.label.toLowerCase()] || "NEUTRO",
      confianca: melhor.score,
    }
  } catch (error) {
    console.error("[SENTIMENT] Erro:", error)
    return analiseSentimentoLocal(texto)
  }
}

export async function analisarSentimentoBatch(
  textos: string[]
): Promise<SentimentoResult[]> {
  const resultados: SentimentoResult[] = []

  // Processar em batches de 5 com delay para evitar rate limit
  const BATCH_SIZE = 5
  for (let i = 0; i < textos.length; i += BATCH_SIZE) {
    const batch = textos.slice(i, i + BATCH_SIZE)
    const batchResults = await Promise.all(
      batch.map((texto) => analisarSentimento(texto))
    )
    resultados.push(...batchResults)

    // Pausa entre batches
    if (i + BATCH_SIZE < textos.length) {
      await delay(1000)
    }
  }

  return resultados
}

// ---------- Fallback local (palavras-chave em PT-BR) ----------

const PALAVRAS_POSITIVAS = [
  "aprovação", "aprova", "lidera", "liderança", "vitória", "vence", "crescimento",
  "apoio", "popular", "sucesso", "conquista", "avança", "melhora", "progresso",
  "favorito", "destaque", "positivo", "benefício", "acordo", "aliança", "elogio",
  "comemora", "celebra", "recorde", "investimento", "desenvolvimento", "proposta",
  "reforma", "inovação",
]

const PALAVRAS_NEGATIVAS = [
  "denúncia", "escândalo", "investigação", "corrupção", "fraude", "crise",
  "queda", "perde", "derrota", "rejeição", "polêmica", "controvérsia",
  "acusação", "crítica", "protesto", "impeachment", "cassação", "improbidade",
  "irregularidade", "suspeita", "problema", "recuo", "falha", "condenação",
  "prisão", "operação", "indiciamento", "delação", "esquema",
]

function analiseSentimentoLocal(texto: string): SentimentoResult {
  const textoLower = texto.toLowerCase()

  let scorePositivo = 0
  let scoreNegativo = 0

  for (const p of PALAVRAS_POSITIVAS) {
    if (textoLower.includes(p)) scorePositivo++
  }
  for (const p of PALAVRAS_NEGATIVAS) {
    if (textoLower.includes(p)) scoreNegativo++
  }

  if (scorePositivo > scoreNegativo) {
    return { sentimento: "POSITIVO", confianca: 0.6 }
  } else if (scoreNegativo > scorePositivo) {
    return { sentimento: "NEGATIVO", confianca: 0.6 }
  }

  return { sentimento: "NEUTRO", confianca: 0.5 }
}
