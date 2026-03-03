// ============================================
// Serviço de coleta de notícias via NEWS API
// https://newsapi.org/docs/endpoints/everything
// ============================================

interface NewsApiArticle {
  title: string
  description: string | null
  url: string
  urlToImage: string | null
  publishedAt: string
  source: { name: string }
}

interface NewsApiResponse {
  status: string
  totalResults: number
  articles: NewsApiArticle[]
}

export interface NoticiaColetada {
  titulo: string
  descricao: string | null
  url: string
  fonte: string
  imagemUrl: string | null
  publicadaEm: Date
  origem: "NEWS_API" | "GOOGLE_RSS"
}

export async function buscarNoticiasNewsApi(
  query: string,
  diasAtras: number = 30
): Promise<NoticiaColetada[]> {
  const apiKey = process.env.NEWS_API_KEY
  if (!apiKey || apiKey === "YOUR_NEWS_API_KEY") {
    console.warn("[NEWS API] Chave não configurada, pulando...")
    return []
  }

  const dataInicio = new Date()
  dataInicio.setDate(dataInicio.getDate() - diasAtras)
  const from = dataInicio.toISOString().split("T")[0]

  const params = new URLSearchParams({
    q: query,
    language: "pt",
    sortBy: "publishedAt",
    from,
    pageSize: "100",
    apiKey,
  })

  try {
    const response = await fetch(
      `https://newsapi.org/v2/everything?${params.toString()}`,
      { next: { revalidate: 0 } }
    )

    if (!response.ok) {
      const errorText = await response.text()
      console.error(`[NEWS API] Erro ${response.status}: ${errorText}`)
      return []
    }

    const data: NewsApiResponse = await response.json()

    if (data.status !== "ok") {
      console.error("[NEWS API] Status não ok:", data)
      return []
    }

    return data.articles
      .filter((a) => a.title && a.url && a.title !== "[Removed]")
      .map((article) => ({
        titulo: article.title,
        descricao: article.description,
        url: article.url,
        fonte: article.source.name,
        imagemUrl: article.urlToImage,
        publicadaEm: new Date(article.publishedAt),
        origem: "NEWS_API" as const,
      }))
  } catch (error) {
    console.error("[NEWS API] Erro na requisição:", error)
    return []
  }
}
