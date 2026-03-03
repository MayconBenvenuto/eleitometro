// ============================================
// Serviço de coleta de notícias via Google News RSS
// Feed: https://news.google.com/rss/search?q=...&hl=pt-BR&gl=BR
// ============================================

import { XMLParser } from "fast-xml-parser"
import type { NoticiaColetada } from "./news-api"

interface RssItem {
  title: string
  link: string
  pubDate: string
  source?: string | { "#text": string }
  description?: string
}

interface RssFeed {
  rss?: {
    channel?: {
      item?: RssItem | RssItem[]
    }
  }
}

export async function buscarNoticiasGoogleRss(
  query: string
): Promise<NoticiaColetada[]> {
  const encodedQuery = encodeURIComponent(query)
  const url = `https://news.google.com/rss/search?q=${encodedQuery}&hl=pt-BR&gl=BR&ceid=BR:pt-419`

  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; Eleitometro/1.0)",
      },
      next: { revalidate: 0 },
    })

    if (!response.ok) {
      console.error(`[GOOGLE RSS] Erro ${response.status}`)
      return []
    }

    const xml = await response.text()
    const parser = new XMLParser({
      ignoreAttributes: false,
      attributeNamePrefix: "@_",
    })
    const feed: RssFeed = parser.parse(xml)

    const items = feed.rss?.channel?.item
    if (!items) return []

    const itemArray = Array.isArray(items) ? items : [items]

    return itemArray
      .filter((item) => item.title && item.link)
      .slice(0, 50) // Limitar a 50 notícias por query
      .map((item) => {
        let fonte = "Google News"
        if (typeof item.source === "string") {
          fonte = item.source
        } else if (item.source && "#text" in item.source) {
          fonte = item.source["#text"]
        }

        return {
          titulo: item.title.replace(/ - .+$/, "").trim(), // Remove " - Veículo" do final
          descricao: item.description
            ? item.description.replace(/<[^>]*>/g, "").trim() // Remove HTML tags
            : null,
          url: item.link,
          fonte,
          imagemUrl: null,
          publicadaEm: new Date(item.pubDate),
          origem: "GOOGLE_RSS" as const,
        }
      })
  } catch (error) {
    console.error("[GOOGLE RSS] Erro na requisição:", error)
    return []
  }
}
