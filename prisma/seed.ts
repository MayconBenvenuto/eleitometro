// @ts-nocheck
import { PrismaClient, CargoEnum } from "@prisma/client"

const prisma = new PrismaClient()

const candidatos = [
  // ===== PRESIDENTE =====
  { nome: "Luiz Inácio Lula da Silva", partido: "PT", cargo: CargoEnum.PRESIDENTE },
  { nome: "Tarcísio de Freitas", partido: "Republicanos", cargo: CargoEnum.PRESIDENTE },
  { nome: "Pablo Marçal", partido: "PRTB", cargo: CargoEnum.PRESIDENTE },
  { nome: "Ciro Gomes", partido: "PDT", cargo: CargoEnum.PRESIDENTE },
  { nome: "Simone Tebet", partido: "MDB", cargo: CargoEnum.PRESIDENTE },
  { nome: "Ronaldo Caiado", partido: "União Brasil", cargo: CargoEnum.PRESIDENTE },
  { nome: "Ratinho Junior", partido: "PSD", cargo: CargoEnum.PRESIDENTE },

  // ===== GOVERNADOR - SP =====
  { nome: "Tarcísio de Freitas", partido: "Republicanos", cargo: CargoEnum.GOVERNADOR, estado: "SP" },
  { nome: "Fernando Haddad", partido: "PT", cargo: CargoEnum.GOVERNADOR, estado: "SP" },
  { nome: "Guilherme Boulos", partido: "PSOL", cargo: CargoEnum.GOVERNADOR, estado: "SP" },

  // ===== GOVERNADOR - RJ =====
  { nome: "Cláudio Castro", partido: "PL", cargo: CargoEnum.GOVERNADOR, estado: "RJ" },
  { nome: "Marcelo Freixo", partido: "PT", cargo: CargoEnum.GOVERNADOR, estado: "RJ" },
  { nome: "Eduardo Paes", partido: "PSD", cargo: CargoEnum.GOVERNADOR, estado: "RJ" },

  // ===== GOVERNADOR - MG =====
  { nome: "Romeu Zema", partido: "Novo", cargo: CargoEnum.GOVERNADOR, estado: "MG" },
  { nome: "Alexandre Kalil", partido: "PSD", cargo: CargoEnum.GOVERNADOR, estado: "MG" },
  { nome: "André Janones", partido: "Avante", cargo: CargoEnum.GOVERNADOR, estado: "MG" },

  // ===== SENADOR/DEPUTADO - SP =====
  { nome: "Marcos Pontes", partido: "PL", cargo: CargoEnum.SENADOR_DEPUTADO, estado: "SP" },
  { nome: "Tabata Amaral", partido: "PSB", cargo: CargoEnum.SENADOR_DEPUTADO, estado: "SP" },
  { nome: "Kim Kataguiri", partido: "União Brasil", cargo: CargoEnum.SENADOR_DEPUTADO, estado: "SP" },

  // ===== SENADOR/DEPUTADO - RJ =====
  { nome: "Flávio Bolsonaro", partido: "PL", cargo: CargoEnum.SENADOR_DEPUTADO, estado: "RJ" },
  { nome: "Alessandro Molon", partido: "PSB", cargo: CargoEnum.SENADOR_DEPUTADO, estado: "RJ" },

  // ===== PREFEITO - São Paulo =====
  { nome: "Ricardo Nunes", partido: "MDB", cargo: CargoEnum.PREFEITO, estado: "SP", cidade: "São Paulo" },
  { nome: "Guilherme Boulos", partido: "PSOL", cargo: CargoEnum.PREFEITO, estado: "SP", cidade: "São Paulo" },
  { nome: "Pablo Marçal", partido: "PRTB", cargo: CargoEnum.PREFEITO, estado: "SP", cidade: "São Paulo" },
  { nome: "Datena", partido: "PSDB", cargo: CargoEnum.PREFEITO, estado: "SP", cidade: "São Paulo" },

  // ===== PREFEITO - Rio de Janeiro =====
  { nome: "Eduardo Paes", partido: "PSD", cargo: CargoEnum.PREFEITO, estado: "RJ", cidade: "Rio de Janeiro" },
  { nome: "Alexandre Ramagem", partido: "PL", cargo: CargoEnum.PREFEITO, estado: "RJ", cidade: "Rio de Janeiro" },
  { nome: "Tarcísio Motta", partido: "PSOL", cargo: CargoEnum.PREFEITO, estado: "RJ", cidade: "Rio de Janeiro" },

  // ===== PREFEITO - Belo Horizonte =====
  { nome: "Fuad Noman", partido: "PSD", cargo: CargoEnum.PREFEITO, estado: "MG", cidade: "Belo Horizonte" },
  { nome: "Bruno Engler", partido: "PL", cargo: CargoEnum.PREFEITO, estado: "MG", cidade: "Belo Horizonte" },
  { nome: "Duda Salabert", partido: "PDT", cargo: CargoEnum.PREFEITO, estado: "MG", cidade: "Belo Horizonte" },
]

async function main() {
  console.log("🌱 Iniciando seed do banco de dados...")

  for (const c of candidatos) {
    await prisma.candidato.upsert({
      where: {
        nome_partido_cargo: {
          nome: c.nome,
          partido: c.partido,
          cargo: c.cargo,
        },
      },
      update: {
        estado: c.estado ?? null,
        cidade: c.cidade ?? null,
        ativo: true,
      },
      create: {
        nome: c.nome,
        partido: c.partido,
        cargo: c.cargo,
        estado: c.estado ?? null,
        cidade: c.cidade ?? null,
        ativo: true,
      },
    })
  }

  const total = await prisma.candidato.count()
  console.log(`✅ Seed concluído! ${total} candidatos no banco.`)
}

main()
  .catch((e) => {
    console.error("❌ Erro no seed:", e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
