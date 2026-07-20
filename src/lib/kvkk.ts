import { siteName, contactEmail, contactPhoneDisplay } from '@/lib/site'

export const kvkkAydinlatmaMetni = {
  title: 'KVKK Aydınlatma Metni',
  updatedAt: '20 Temmuz 2026',
  sections: [
    {
      heading: 'Veri sorumlusu',
      body: `${siteName} (“Şirket”) olarak 6698 sayılı Kişisel Verilerin Korunması Kanunu (“KVKK”) kapsamında veri sorumlusu sıfatıyla hareket etmekteyiz.`,
    },
    {
      heading: 'İşlenen kişisel veriler',
      body:
        'Ad, soyad, telefon numarası, e-posta adresi, talep ve mesaj içeriği, randevu bilgileri; gayrimenkul ilanı süreçlerinde paylaştığınız kimlik ve iletişim bilgileri ile web sitemiz üzerindeki çerez ve trafik verileri işlenebilmektedir.',
    },
    {
      heading: 'İşleme amaçları',
      body:
        'İletişim taleplerinizi yanıtlamak, gayrimenkul danışmanlığı hizmeti sunmak, randevu planlamak, sözleşme öncesi süreçleri yürütmek, yasal yükümlülükleri yerine getirmek ve meşru menfaatlerimiz çerçevesinde hizmet kalitesini artırmak.',
    },
    {
      heading: 'Aktarım',
      body:
        'Kişisel verileriniz; yasal zorunluluk halinde yetkili kamu kurumlarına, hizmet aldığımız barındırma ve iletişim altyapı sağlayıcılarına KVKK’nın 8. ve 9. maddelerine uygun şekilde aktarılabilir.',
    },
    {
      heading: 'Haklarınız',
      body:
        'KVKK’nın 11. maddesi uyarınca kişisel verilerinizin işlenip işlenmediğini öğrenme, düzeltilmesini veya silinmesini talep etme, işlemeye itiraz etme ve zararın giderilmesini isteme haklarına sahipsiniz.',
    },
    {
      heading: 'Başvuru',
      body: `Taleplerinizi ${contactEmail} adresine veya ${contactPhoneDisplay} numarası üzerinden iletebilirsiniz.`,
    },
  ],
}
