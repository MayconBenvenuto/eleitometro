// ============================================
// Orquestrador de coleta de notícias
// Combina NEWS API + Google News RSS, deduplica, 
// salva no banco e analisa sentimento
// ============================================

import { prisma } from "@/lib/prisma"
import { buscarNoticiasNewsApi, type NoticiaColetada } from "./news-api"
import { buscarNoticiasGoogleRss } from "./google-news-rss"
import { analisarSentimento } from "./sentiment-analyzer"

// Tipo inferido do Prisma
type Candidato = {
  id: string
  nome: string
  partido: string
  cargo: string
  estado: string | null
  cidade: string | null
  fotoUrl: string | null
  ativo: boolean
}

// Termos de busca para cada candidato (nome + variações)
function gerarQuerysBusca(candidato: Candidato): string[] {
  const nomes = candidato.nome.split(" ")
  const queries: string[] = []

  // Nome completo
  queries.push(`"${candidato.nome}"`)

  // Último sobrenome (se tiver mais de 2 nomes)
  if (nomes.length >= 2) {
    const sobrenome = nomes[nomes.length - 1]
    // Evitar sobrenomes muito comuns que gerariam ruído
    const comunS = ["silva", "santos", "junior", "filho", "neto"]
    if (!comunS.includes(sobrenome.toLowerCase())) {
      queries.push(`"${sobrenome}" eleição OR candidato OR política`)
    }
  }

  return queries
}

// Verificar se uma notícia menciona um candidato
function noticiaMencionaCandidato(
  noticia: NoticiaColetada,
  candidato: Candidato
): boolean {
  const textoCompleto = `${noticia.titulo} ${noticia.descricao || ""}`.toLowerCase()
  const nomeCompleto = candidato.nome.toLowerCase()

  // Checar nome completo
  if (textoCompleto.includes(nomeCompleto)) return true

  // Checar partes do nome (pelo menos primeiro + último nome)
  const nomes = candidato.nome.split(" ")
  if (nomes.length >= 2) {
    const primeiro = nomes[0].toLowerCase()
    const ultimo = nomes[nomes.length - 1].toLowerCase()
    // Ambos devem estar presentes
    if (textoCompleto.includes(primeiro) && textoCompleto.includes(ultimo)) {
      return true
    }
  }

  // Checar apelidos conhecidos
  const apelidos: Record<string, string[]> = {
    "luiz inácio lula da silva": ["lula"],
    "tarcísio de freitas": ["tarcísio"],
    "pablo marçal": ["marçal"],
    "ciro gomes": ["ciro"],
    "simone tebet": ["tebet", "simone"],
    "guilherme boulos": ["boulos"],
    "fernando haddad": ["haddad"],
    "eduardo paes": ["paes"],
    "romeu zema": ["zema"],
    "alexandre kalil": ["kalil"],
    "flávio bolsonaro": ["flávio bolsonaro"],
    "tabata amaral": ["tabata"],
    "ricardo nunes": ["nunes"],
    "ronaldo caiado": ["caiado"],
    "ratinho junior": ["ratinho"],
  }

  const apelidosCandidato = apelidos[nomeCompleto] || []
  for (const apelido of apelidosCandidato) {
    if (textoCompleto.includes(apelido.toLowerCase())) return true
  }

  return false
}

// Deduplica notícias por URL
function deduplicarNoticias(noticias: NoticiaColetada[]): NoticiaColetada[] {
  const urlsVistas = new Set<string>()
  const resultado: NoticiaColetada[] = []

  for (const n of noticias) {
    // Normalizar URL removendo query params e hash
    const urlBase = n.url.split("?")[0].split("#")[0]
    if (!urlsVistas.has(urlBase)) {
      urlsVistas.add(urlBase)
      resultado.push(n)
    }
  }

  return resultado
}

export interface ColetaResult {
  candidatosProcessados: number
  noticiasColetadas: number
  noticiasNovas: number
  noticiasAnalisadas: number
  erros: string[]
}

export async function executarColeta(): Promise<ColetaResult> {
  const resultado: ColetaResult = {
    candidatosProcessados: 0,
    noticiasColetadas: 0,
    noticiasNovas: 0,
    noticiasAnalisadas: 0,
    erros: [],
  }

  // 1. Buscar todos os candidatos ativos
  const candidatos = await prisma.candidato.findMany({
    where: { ativo: true },
  })

  console.log(`[COLETA] Processando ${candidatos.length} candidatos...`)

  // 2. Para cada candidato, coletar notícias
  for (const candidato of candidatos) {
    try {
      const queries = gerarQuerysBusca(candidato)
      let todasNoticias: NoticiaColetada[] = []

      for (const query of queries) {
        // Google News RSS (sem limite de uso)
        const noticiasRss = await buscarNoticiasGoogleRss(query)
        todasNoticias.push(...noticiasRss)

        // NEWS API (com limite, usar com parcimônia - só primeira query)
        if (query === queries[0]) {
          const noticiasApi = await buscarNoticiasNewsApi(query, 30)
          todasNoticias.push(...noticiasApi)
        }
      }

      // Deduplicar
      todasNoticias = deduplicarNoticias(todasNoticias)
      resultado.noticiasColetadas += todasNoticias.length

      // 3. Salvar notícias no banco e associar ao candidato
      for (const noticia of todasNoticias) {
        try {
          // Verificar se a notícia realmente menciona o candidato
          if (!noticiaMencionaCandidato(noticia, candidato)) continue

          // Upsert da notícia
          const noticiaDb = await prisma.noticia.upsert({
            where: { url: noticia.url },
            update: {}, // Não atualizar se já existe
            create: {
              titulo: noticia.titulo,
              descricao: noticia.descricao,
              url: noticia.url,
              fonte: noticia.fonte,
              imagemUrl: noticia.imagemUrl,
              publicadaEm: noticia.publicadaEm,
              origem: noticia.origem,
            },
          })

          // Verificar se já existe a associação notícia-candidato
          const existeAssociacao = await prisma.noticiaCandidato.findUnique({
            where: {
              noticiaId_candidatoId: {
                noticiaId: noticiaDb.id,
                candidatoId: candidato.id,
              },
            },
          })

          if (!existeAssociacao) {
            resultado.noticiasNovas++

            // 4. Analisar sentimento
            const textoAnalise = `${noticia.titulo}. ${noticia.descricao || ""}`
            const sentimentoResult = await analisarSentimento(textoAnalise)

            await prisma.noticiaCandidato.create({
              data: {
                noticiaId: noticiaDb.id,
                candidatoId: candidato.id,
                sentimento: sentimentoResult.sentimento,
                scoreConfianca: sentimentoResult.confianca,
                analisadaEm: new Date(),
              },
            })

            resultado.noticiasAnalisadas++
          }
        } catch (error) {
          // Silenciar erros de notícia individual (ex: URL duplicada em race condition)
          const msg = error instanceof Error ? error.message : String(error)
          if (!msg.includes("Unique constraint")) {
            resultado.erros.push(`Notícia "${noticia.titulo.slice(0, 50)}": ${msg}`)
          }
        }
      }

      resultado.candidatosProcessados++
      console.log(`[COLETA] ✅ ${candidato.nome}: ${todasNoticias.length} notícias encontradas`)

      // Pausa entre candidatos para não sobrecarregar APIs
      await new Promise((r) => setTimeout(r, 500))
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error)
      resultado.erros.push(`Candidato ${candidato.nome}: ${msg}`)
      console.error(`[COLETA] ❌ ${candidato.nome}: ${msg}`)
    }
  }

  // 5. Calcular scores após coleta
  await calcularScoresTodosCandidatos()

  console.log(
    `[COLETA] Completo: ${resultado.noticiasColetadas} coletadas, ${resultado.noticiasNovas} novas, ${resultado.noticiasAnalisadas} analisadas`
  )

  return resultado
}

// ============================================
// Cálculo do Eleitômetro Score
// ============================================

async function calcularScoresTodosCandidatos() {
  const candidatos = await prisma.candidato.findMany({
    where: { ativo: true },
  })

  const hoje = new Date()
  hoje.setHours(0, 0, 0, 0)

  for (const candidato of candidatos) {
    try {
      // Buscar notícias dos últimos 30 dias
      const trintaDiasAtras = new Date()
      trintaDiasAtras.setDate(trintaDiasAtras.getDate() - 30)

      const associacoes = await prisma.noticiaCandidato.findMany({
        where: {
          candidatoId: candidato.id,
          sentimento: { not: null },
          noticia: {
            publicadaEm: { gte: trintaDiasAtras },
          },
        },
        include: { noticia: true },
      })

      const total = associacoes.length
      if (total === 0) {
        // Sem notícias, score neutro
        await prisma.scoreHistorico.upsert({
          where: {
            candidatoId_data: {
              candidatoId: candidato.id,
              data: hoje,
            },
          },
          update: {
            score: 50,
            sentimentoPositivo: 0,
            sentimentoNeutro: 100,
            sentimentoNegativo: 0,
            noticiasProcessadas: 0,
          },
          create: {
            candidatoId: candidato.id,
            data: hoje,
            score: 50,
            sentimentoPositivo: 0,
            sentimentoNeutro: 100,
            sentimentoNegativo: 0,
            noticiasProcessadas: 0,
          },
        })
        continue
      }

      const positivas = associacoes.filter((a: { sentimento: string | null }) => a.sentimento === "POSITIVO").length
      const neutras = associacoes.filter((a: { sentimento: string | null }) => a.sentimento === "NEUTRO").length
      const negativas = associacoes.filter((a: { sentimento: string | null }) => a.sentimento === "NEGATIVO").length

      const pctPositivo = Math.round((positivas / total) * 100)
      const pctNeutro = Math.round((neutras / total) * 100)
      const pctNegativo = Math.round((negativas / total) * 100)

      // Score: média ponderada - positivas valem 1, neutras valem 0.5, negativas valem 0
      // Resultado de 0 a 100
      const scoreRaw = ((positivas * 1.0 + neutras * 0.5 + negativas * 0.0) / total) * 100

      // Ajuste por volume (bônus de até +5 por ter muitas notícias)
      const bonusVolume = Math.min(5, Math.log10(total + 1) * 3)
      const score = Math.min(100, Math.max(0, Math.round(scoreRaw + bonusVolume)))

      await prisma.scoreHistorico.upsert({
        where: {
          candidatoId_data: {
            candidatoId: candidato.id,
            data: hoje,
          },
        },
        update: {
          score,
          sentimentoPositivo: pctPositivo,
          sentimentoNeutro: pctNeutro,
          sentimentoNegativo: pctNegativo,
          noticiasProcessadas: total,
        },
        create: {
          candidatoId: candidato.id,
          data: hoje,
          score,
          sentimentoPositivo: pctPositivo,
          sentimentoNeutro: pctNeutro,
          sentimentoNegativo: pctNegativo,
          noticiasProcessadas: total,
        },
      })
    } catch (error) {
      console.error(`[SCORE] Erro ao calcular score de ${candidato.nome}:`, error)
    }
  }
}
