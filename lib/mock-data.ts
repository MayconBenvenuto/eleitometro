export type Cargo = "Presidente" | "Governador" | "Senador/Deputado" | "Prefeito"

export interface Candidato {
  id: string
  nome: string
  partido: string
  score: number
  sentimento: {
    positivo: number
    neutro: number
    negativo: number
  }
  tendencia: "up" | "down"
  variacao: number
}

export interface Noticia {
  id: string
  titulo: string
  veiculo: string
  classificacao: "Positiva" | "Negativa"
  tempo: string
}

export const candidatos: Record<Cargo, Candidato[]> = {
  Presidente: [
    {
      id: "1",
      nome: "Carlos Eduardo Silva",
      partido: "PSD",
      score: 78,
      sentimento: { positivo: 55, neutro: 25, negativo: 20 },
      tendencia: "up",
      variacao: 3.2,
    },
    {
      id: "2",
      nome: "Marina Alves Costa",
      partido: "MDB",
      score: 65,
      sentimento: { positivo: 40, neutro: 35, negativo: 25 },
      tendencia: "up",
      variacao: 1.8,
    },
    {
      id: "3",
      nome: "Roberto Fernandes",
      partido: "PT",
      score: 52,
      sentimento: { positivo: 35, neutro: 30, negativo: 35 },
      tendencia: "down",
      variacao: 2.1,
    },
    {
      id: "4",
      nome: "Juliana Martins",
      partido: "PSDB",
      score: 41,
      sentimento: { positivo: 30, neutro: 40, negativo: 30 },
      tendencia: "down",
      variacao: 0.5,
    },
    {
      id: "5",
      nome: "Paulo Henrique Dias",
      partido: "PL",
      score: 33,
      sentimento: { positivo: 25, neutro: 30, negativo: 45 },
      tendencia: "up",
      variacao: 4.7,
    },
  ],
  Governador: [
    {
      id: "6",
      nome: "Ana Beatriz Souza",
      partido: "PP",
      score: 72,
      sentimento: { positivo: 50, neutro: 30, negativo: 20 },
      tendencia: "up",
      variacao: 2.5,
    },
    {
      id: "7",
      nome: "Fernando Lima",
      partido: "PDT",
      score: 58,
      sentimento: { positivo: 38, neutro: 32, negativo: 30 },
      tendencia: "down",
      variacao: 1.3,
    },
    {
      id: "8",
      nome: "Claudia Ramos",
      partido: "PSOL",
      score: 45,
      sentimento: { positivo: 42, neutro: 28, negativo: 30 },
      tendencia: "up",
      variacao: 3.1,
    },
  ],
  "Senador/Deputado": [
    {
      id: "9",
      nome: "Ricardo Oliveira",
      partido: "União",
      score: 68,
      sentimento: { positivo: 48, neutro: 32, negativo: 20 },
      tendencia: "up",
      variacao: 1.9,
    },
    {
      id: "10",
      nome: "Tatiane Mendes",
      partido: "PSD",
      score: 55,
      sentimento: { positivo: 36, neutro: 34, negativo: 30 },
      tendencia: "down",
      variacao: 0.8,
    },
    {
      id: "11",
      nome: "Marcos Antunes",
      partido: "MDB",
      score: 42,
      sentimento: { positivo: 30, neutro: 38, negativo: 32 },
      tendencia: "up",
      variacao: 2.4,
    },
  ],
  Prefeito: [
    {
      id: "12",
      nome: "Luciana Barros",
      partido: "PT",
      score: 74,
      sentimento: { positivo: 52, neutro: 28, negativo: 20 },
      tendencia: "up",
      variacao: 4.1,
    },
    {
      id: "13",
      nome: "Gustavo Pereira",
      partido: "PL",
      score: 61,
      sentimento: { positivo: 40, neutro: 30, negativo: 30 },
      tendencia: "down",
      variacao: 1.6,
    },
    {
      id: "14",
      nome: "Renata Campos",
      partido: "PSDB",
      score: 48,
      sentimento: { positivo: 33, neutro: 37, negativo: 30 },
      tendencia: "up",
      variacao: 2.8,
    },
  ],
}

export const noticias: Noticia[] = [
  {
    id: "1",
    titulo: "Candidato lidera pesquisas em todos os estados do Nordeste",
    veiculo: "Folha de S.Paulo",
    classificacao: "Positiva",
    tempo: "Há 2 horas",
  },
  {
    id: "2",
    titulo: "Denúncia de irregularidade em campanha eleitoral é investigada pelo TSE",
    veiculo: "O Globo",
    classificacao: "Negativa",
    tempo: "Há 3 horas",
  },
  {
    id: "3",
    titulo: "Nova proposta econômica ganha apoio de especialistas do mercado",
    veiculo: "Estadão",
    classificacao: "Positiva",
    tempo: "Há 5 horas",
  },
  {
    id: "4",
    titulo: "Debate televisivo acirra disputa entre candidatos favoritos",
    veiculo: "UOL",
    classificacao: "Negativa",
    tempo: "Há 6 horas",
  },
]

export const evolucaoSentimento = [
  { dia: "Seg", positivo: 62, negativo: 28, neutro: 10 },
  { dia: "Ter", positivo: 58, negativo: 30, neutro: 12 },
  { dia: "Qua", positivo: 65, negativo: 22, neutro: 13 },
  { dia: "Qui", positivo: 60, negativo: 26, neutro: 14 },
  { dia: "Sex", positivo: 70, negativo: 20, neutro: 10 },
  { dia: "Sab", positivo: 68, negativo: 22, neutro: 10 },
  { dia: "Dom", positivo: 75, negativo: 18, neutro: 7 },
]

export const estados = [
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO",
  "MA", "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI",
  "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO",
]

export const cidades: Record<string, string[]> = {
  SP: ["São Paulo", "Campinas", "Santos", "Ribeirão Preto"],
  RJ: ["Rio de Janeiro", "Niterói", "Petrópolis", "Nova Iguaçu"],
  MG: ["Belo Horizonte", "Uberlândia", "Juiz de Fora", "Contagem"],
  BA: ["Salvador", "Feira de Santana", "Vitória da Conquista"],
  PR: ["Curitiba", "Londrina", "Maringá", "Cascavel"],
  RS: ["Porto Alegre", "Caxias do Sul", "Pelotas", "Canoas"],
}
