/**
 * nwcrm/.env dosyasından DATABASE_URL ve (varsa) NEXTAUTH_URL okuyup
 * nw-website/.env.local yazar. Böylece yanlışlıkla kalan localhost:5432 vb. düzelir.
 */
const fs = require('fs')
const path = require('path')

const websiteRoot = path.resolve(__dirname, '..')
const crmEnvPath = path.resolve(websiteRoot, '..', 'nwcrm', '.env')
const outPath = path.join(websiteRoot, '.env.local')

if (!fs.existsSync(crmEnvPath)) {
  console.error('[sync-env] nwcrm/.env bulunamadı:', crmEnvPath)
  process.exit(1)
}

const raw = fs.readFileSync(crmEnvPath, 'utf8')
const lines = raw.split(/\r?\n/)

const dbLine = lines.find((l) => /^\s*DATABASE_URL=/.test(l))
if (!dbLine) {
  console.error('[sync-env] nwcrm/.env içinde DATABASE_URL satırı yok')
  process.exit(1)
}

const nextAuthLine = lines.find((l) => /^\s*NEXTAUTH_URL=/.test(l))
let crmPublicOrigin = 'https://crm.newworldemlak.com.tr'
if (nextAuthLine) {
  const v = nextAuthLine.split('=').slice(1).join('=').trim()
  const unquoted = v.replace(/^["']|["']$/g, '')
  if (unquoted.startsWith('http')) {
    crmPublicOrigin = unquoted.replace(/\/$/, '')
  }
}

const header = [
  '# Otomatik: npm run sync:env (nwcrm/.env ile senkron)',
  '# Elle düzenlediyseniz sync tekrar çalıştırınca üzerine yazılır.',
  '',
].join('\n')

const body = `${dbLine.trim()}\nCRM_PUBLIC_ORIGIN=${crmPublicOrigin}\n`
fs.writeFileSync(outPath, header + body, 'utf8')
console.log('[sync-env] yazıldı:', outPath)
console.log('[sync-env] CRM_PUBLIC_ORIGIN =', crmPublicOrigin)
