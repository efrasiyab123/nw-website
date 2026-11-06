import path from 'node:path'
import { config as loadEnv } from 'dotenv'
import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { Pool } from 'pg'

const root = process.cwd()
loadEnv({ path: path.join(root, '.env') })
loadEnv({ path: path.join(root, '.env.local'), override: true })

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient }

function createPrismaClient() {
  const connectionString = process.env.DATABASE_URL
  if (!connectionString) {
    throw new Error(
      'DATABASE_URL tanımlı değil. nw-website içinde `npm run sync:env` çalıştırın (nwcrm/.env.local veya .env ile .env.local oluşturur) veya .env.local dosyasını elle doldurun.',
    )
  }
  const pool = new Pool({
    connectionString,
    max: 5,
    connectionTimeoutMillis: 5000,
    idleTimeoutMillis: 10000,
    query_timeout: 10000,
    statement_timeout: 10000,
  })
  const adapter = new PrismaPg(pool)
  return new PrismaClient({ adapter })
}

/** İlk sorguda bağlanır; böylece `next dev` ortam değişkeni olmadan da ayağa kalkabilir. */
export function getPrisma(): PrismaClient {
  if (globalForPrisma.prisma) return globalForPrisma.prisma
  const client = createPrismaClient()
  if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = client
  return client
}
