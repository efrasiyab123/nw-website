/**
 * nwcrm ortam dosyasından DATABASE_URL ve (varsa) NEXTAUTH_URL okuyup
 * nw-website/.env.local yazar. Böylece yanlışlıkla kalan eski sunucu / localhost adresi düzelir.
 *
 * Next.js ile aynı öncelik: nwcrm/.env.local, yoksa nwcrm/.env.
 * Farklı bir dosya için: npm run sync:env -- C:\yol\production.env
 */
const fs = require('fs')
const path = require('path')

const websiteRoot = path.resolve(__dirname, '..')
const crmRoot = path.resolve(websiteRoot, '..', 'nwcrm')
const outPath = path.join(websiteRoot, '.env.local')

/** Veritabanı taşındı (2026): bu adresler artık yanıt vermiyor. */
const RETIRED_DB_HOSTS = ['46.224.211.72']

const candidates = process.argv[2]
  ? [path.resolve(process.argv[2])]
  : [path.join(crmRoot, '.env.local'), path.join(crmRoot, '.env')]

function readVar(lines, key) {
  const line = [...lines].reverse().find((l) => new RegExp(`^\\s*${key}=`).test(l))
  if (!line) return null
  return line.split('=').slice(1).join('=').trim().replace(/^["']|["']$/g, '')
}

let crmEnvPath = null
let dbUrl = null
let lines = []
for (const p of candidates) {
  if (!fs.existsSync(p)) continue
  lines = fs.readFileSync(p, 'utf8').split(/\r?\n/)
  dbUrl = readVar(lines, 'DATABASE_URL')
  if (dbUrl) {
    crmEnvPath = p
    break
  }
}

if (!crmEnvPath || !dbUrl) {
  console.error('[sync-env] DATABASE_URL bulunamadı. Bakılan dosyalar:')
  for (const p of candidates) console.error('  -', p, fs.existsSync(p) ? '(DATABASE_URL yok)' : '(dosya yok)')
  process.exit(1)
}

let dbHost = '?'
try {
  dbHost = new URL(dbUrl).hostname
} catch {
  console.error('[sync-env] DATABASE_URL geçerli bir bağlantı adresi değil:', crmEnvPath)
  process.exit(1)
}
if (RETIRED_DB_HOSTS.includes(dbHost)) {
  console.warn(`[sync-env] UYARI: ${crmEnvPath} hâlâ eski veritabanı sunucusunu (${dbHost}) gösteriyor.`)
  console.warn('[sync-env] Yeni sunucu: 10.10.10.44:5432/nw, kullanıcı nwcrm_user. Önce CRM ortam dosyasını güncelleyin.')
}

let crmPublicOrigin = 'https://crm.newworldemlak.com.tr'
const nextAuth = readVar(lines, 'NEXTAUTH_URL')
if (nextAuth && nextAuth.startsWith('http')) crmPublicOrigin = nextAuth.replace(/\/$/, '')

const header = [
  `# Otomatik: npm run sync:env (${path.basename(crmEnvPath)} ile senkron)`,
  '# Elle düzenlediyseniz sync tekrar çalıştırınca üzerine yazılır.',
  '',
].join('\n')

fs.writeFileSync(outPath, `${header}DATABASE_URL="${dbUrl}"\nCRM_PUBLIC_ORIGIN=${crmPublicOrigin}\n`, 'utf8')
console.log('[sync-env] kaynak:', crmEnvPath)
console.log('[sync-env] yazıldı:', outPath)
console.log('[sync-env] veritabanı sunucusu =', dbHost)
console.log('[sync-env] CRM_PUBLIC_ORIGIN =', crmPublicOrigin)
