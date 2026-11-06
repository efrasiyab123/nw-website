/** Veritabanı hata mesajından kullanıcıya gösterilecek düzeltme önerisi (bağlantı bilgisi sızdırmadan). */
export function dbErrorHint(message: string): string {
  const m = message.toLowerCase()
  if (m.includes('pg_hba.conf'))
    return 'Veritabanı sunucusu bu kullanıcıya / bu makineye izin vermiyor. Yeni sunucuda (10.10.10.44) yalnızca nwcrm_user girişi açık; DATABASE_URL içindeki kullanıcı adını kontrol edin.'
  if (m.includes('password authentication failed'))
    return 'Veritabanı şifresi hatalı. DATABASE_URL içindeki şifreyi CRM sunucusundaki /etc/nwcrm/production.env ile aynı yapın.'
  if (m.includes('timeout') || m.includes('etimedout') || m.includes('econnrefused') || m.includes('enotfound'))
    return 'Veritabanı sunucusuna ulaşılamıyor. Sunucu taşındıysa DATABASE_URL hâlâ eski adresi (46.224.211.72) gösteriyor olabilir; yeni adres 10.10.10.44 ve WireGuard bağlantısı açık olmalı.'
  if (m.includes('database_url'))
    return 'DATABASE_URL tanımlı değil.'
  return 'Veritabanı bağlantı ayarlarını kontrol edin.'
}
