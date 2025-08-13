import { createContext, useContext, useState, ReactNode } from 'react';

export interface Page {
  id: string;
  title: string;
  slug: string;
  content: string;
  category: 'KURUMSAL' | 'GUVENLIK' | 'REHBER';
  isActive: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
}

interface PagesContextType {
  pages: Page[];
  getPageBySlug: (slug: string) => Page | undefined;
  getPagesByCategory: (category: string) => Page[];
  createPage: (page: Omit<Page, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Page>;
  updatePage: (id: string, page: Partial<Page>) => Promise<Page>;
  deletePage: (id: string) => Promise<void>;
  loading: boolean;
}

const PagesContext = createContext<PagesContextType | undefined>(undefined);

interface PagesProviderProps {
  children: ReactNode;
}

export const PagesProvider = ({ children }: PagesProviderProps) => {
  const [loading, setLoading] = useState(false);
  const [pages, setPages] = useState<Page[]>([
    // Kurumsal Sayfalar
    {
      id: '1',
      title: 'Hakkımızda',
      slug: 'hakkimizda',
      content: `
        <h2>Webyasoft - Emlak Piyasa Yazılımı</h2>
        <p>2024 yılında kurulan Webyasoft, emlak sektörüne yönelik modern ve kullanıcı dostu yazılım çözümleri geliştiren bir teknoloji şirketidir.</p>
        
        <h3>Misyonumuz</h3>
        <p>Emlak profesyonellerinin işlerini daha verimli yapabilmeleri için teknolojik altyapı sağlamak ve sektörde dijital dönüşümü desteklemektir.</p>
        
        <h3>Vizyonumuz</h3>
        <p>Türkiye'nin en güvenilir ve kapsamlı emlak yazılım platformu olmak.</p>
        
        <h3>Değerlerimiz</h3>
        <ul>
          <li>Güvenilirlik ve şeffaflık</li>
          <li>Sürekli yenilik ve gelişim</li>
          <li>Müşteri memnuniyeti odaklılık</li>
          <li>Teknolojik mükemmellik</li>
        </ul>
      `,
      category: 'KURUMSAL',
      isActive: true,
      order: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: '2',
      title: 'İletişim',
      slug: 'iletisim',
      content: `
        <h2>İletişim Bilgileri</h2>
        
        <h3>Genel Merkez</h3>
        <p>
          <strong>Adres:</strong> Teknoloji Geliştirme Bölgesi, İnovasyon Caddesi No:123<br>
          Çankaya/Ankara<br><br>
          
          <strong>Telefon:</strong> +90 312 123 45 67<br>
          <strong>E-posta:</strong> info@webyasoft.com<br>
          <strong>Web:</strong> www.webyasoft.com
        </p>
        
        <h3>Destek Hattı</h3>
        <p>
          <strong>Teknik Destek:</strong> +90 850 123 45 67<br>
          <strong>E-posta:</strong> destek@webyasoft.com<br>
          <strong>Çalışma Saatleri:</strong> Pazartesi - Cuma, 09:00 - 18:00
        </p>
        
        <h3>Satış ve İş Geliştirme</h3>
        <p>
          <strong>Telefon:</strong> +90 312 123 45 68<br>
          <strong>E-posta:</strong> satis@webyasoft.com
        </p>
      `,
      category: 'KURUMSAL',
      isActive: true,
      order: 2,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: '3',
      title: 'Kariyer',
      slug: 'kariyer',
      content: `
        <h2>Kariyer Fırsatları</h2>
        <p>Webyasoft ailesi olarak, teknoloji tutkunu, yenilikçi ve gelişime açık yetenekli kişileri aramaktayız.</p>
        
        <h3>Neden Webyasoft?</h3>
        <ul>
          <li>Yenilikçi ve dinamik çalışma ortamı</li>
          <li>Sürekli öğrenme ve gelişim imkanları</li>
          <li>Rekabetçi maaş ve yan haklar</li>
          <li>Esnek çalışma saatleri</li>
          <li>Uzaktan çalışma imkanı</li>
          <li>Sağlık sigortası ve özel emeklilik</li>
        </ul>
        
        <h3>Açık Pozisyonlar</h3>
        <p>Güncel iş ilanlarımız için <strong>kariyer@webyasoft.com</strong> adresine CV'nizi gönderebilirsiniz.</p>
        
        <h3>Staj Programı</h3>
        <p>Üniversite öğrencileri için staj imkanları sunuyoruz. Detaylı bilgi için iletişime geçin.</p>
      `,
      category: 'KURUMSAL',
      isActive: true,
      order: 3,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    
    // Güvenlik Sayfaları
    {
      id: '4',
      title: 'Gizlilik Politikası',
      slug: 'gizlilik-politikasi',
      content: `
        <h2>Gizlilik Politikası</h2>
        <p><em>Son güncelleme: ${new Date().toLocaleDateString('tr-TR')}</em></p>
        
        <h3>1. Veri Toplama</h3>
        <p>Platformumuzda aşağıdaki kişisel verilerinizi topluyoruz:</p>
        <ul>
          <li>Ad, soyad ve iletişim bilgileri</li>
          <li>E-posta adresi ve telefon numarası</li>
          <li>Firma bilgileri</li>
          <li>Platform kullanım verileri</li>
        </ul>
        
        <h3>2. Veri Kullanımı</h3>
        <p>Topladığımız veriler şu amaçlarla kullanılır:</p>
        <ul>
          <li>Hizmet sunumu ve müşteri desteği</li>
          <li>Platform güvenliğinin sağlanması</li>
          <li>Yasal yükümlülüklerin yerine getirilmesi</li>
          <li>Hizmet kalitesinin artırılması</li>
        </ul>
        
        <h3>3. Veri Güvenliği</h3>
        <p>Verilerinizin güvenliği için endüstri standardı güvenlik önlemleri alıyoruz:</p>
        <ul>
          <li>SSL şifreleme</li>
          <li>Güvenli veri depolama</li>
          <li>Düzenli güvenlik denetimleri</li>
          <li>Erişim kontrolü ve yetkilendirme</li>
        </ul>
        
        <h3>4. Çerez Politikası</h3>
        <p>Platformumuzda kullanıcı deneyimini iyileştirmek için çerezler kullanıyoruz. Çerez ayarlarınızı tarayıcınızdan yönetebilirsiniz.</p>
        
        <h3>5. İletişim</h3>
        <p>Gizlilik politikası ile ilgili sorularınız için: <strong>gizlilik@webyasoft.com</strong></p>
      `,
      category: 'GUVENLIK',
      isActive: true,
      order: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: '5',
      title: 'Kullanım Şartları',
      slug: 'kullanim-sartlari',
      content: `
        <h2>Kullanım Şartları</h2>
        <p><em>Son güncelleme: ${new Date().toLocaleDateString('tr-TR')}</em></p>
        
        <h3>1. Genel Hükümler</h3>
        <p>Bu platform Webyasoft tarafından işletilmektedir. Platformu kullanarak bu şartları kabul etmiş sayılırsınız.</p>
        
        <h3>2. Kullanıcı Yükümlülükleri</h3>
        <ul>
          <li>Doğru ve güncel bilgi sağlamak</li>
          <li>Hesap güvenliğini korumak</li>
          <li>Yasalara ve platform kurallarına uymak</li>
          <li>Diğer kullanıcılara saygılı davranmak</li>
        </ul>
        
        <h3>3. Yasak Faaliyetler</h3>
        <p>Aşağıdaki faaliyetler kesinlikle yasaktır:</p>
        <ul>
          <li>Yanıltıcı veya sahte ilan yayınlamak</li>
          <li>Spam veya istenmeyen mesaj göndermek</li>
          <li>Sistemi kötüye kullanmak</li>
          <li>Telif hakkı ihlali yapmak</li>
        </ul>
        
        <h3>4. Sorumluluk Sınırlaması</h3>
        <p>Webyasoft, platform üzerindeki içeriklerden ve kullanıcı etkileşimlerinden doğabilecek zararlardan sorumlu değildir.</p>
        
        <h3>5. Değişiklikler</h3>
        <p>Bu şartlar önceden bildirimde bulunularak değiştirilebilir.</p>
      `,
      category: 'GUVENLIK',
      isActive: true,
      order: 2,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: '6',
      title: 'KVKK Aydınlatma Metni',
      slug: 'kvkk-aydinlatma-metni',
      content: `
        <h2>KVKK Aydınlatma Metni</h2>
        <p><em>6698 sayılı Kişisel Verilerin Korunması Kanunu uyarınca</em></p>
        
        <h3>Veri Sorumlusu</h3>
        <p>
          <strong>Webyasoft Teknoloji A.Ş.</strong><br>
          Teknoloji Geliştirme Bölgesi, İnovasyon Caddesi No:123<br>
          Çankaya/Ankara
        </p>
        
        <h3>İşlenen Kişisel Veriler</h3>
        <ul>
          <li>Kimlik bilgileri (ad, soyad)</li>
          <li>İletişim bilgileri (telefon, e-posta, adres)</li>
          <li>Müşteri işlem bilgileri</li>
          <li>Pazarlama bilgileri</li>
        </ul>
        
        <h3>Veri İşleme Amaçları</h3>
        <ul>
          <li>Hizmet sunumu ve sözleşme yönetimi</li>
          <li>Müşteri memnuniyeti ve destek hizmetleri</li>
          <li>Yasal yükümlülüklerin yerine getirilmesi</li>
          <li>İş geliştirme ve pazarlama faaliyetleri</li>
        </ul>
        
        <h3>Veri Saklama Süresi</h3>
        <p>Kişisel verileriniz, işleme amacının gerektirdiği süre boyunca ve yasal saklama süreleri dikkate alınarak saklanır.</p>
        
        <h3>Veri Sahiplerinin Hakları</h3>
        <ul>
          <li>Kişisel verilerinin işlenip işlenmediğini öğrenme</li>
          <li>İşlenen kişisel verileri hakkında bilgi talep etme</li>
          <li>Kişisel verilerin düzeltilmesini isteme</li>
          <li>Kişisel verilerin silinmesini isteme</li>
        </ul>
        
        <h3>İletişim</h3>
        <p>KVKK kapsamındaki talepleriniz için: <strong>kvkk@webyasoft.com</strong></p>
      `,
      category: 'GUVENLIK',
      isActive: true,
      order: 3,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    
    // Rehber Sayfaları
    {
      id: '7',
      title: 'Platform Kullanım Kılavuzu',
      slug: 'kullanim-kilavuzu',
      content: `
        <h2>Platform Kullanım Kılavuzu</h2>
        
        <h3>1. Hesap Oluşturma</h3>
        <p>Platforma kayıt olmak için:</p>
        <ol>
          <li>Ana sayfada "Kayıt Ol" butonuna tıklayın</li>
          <li>Gerekli bilgileri doldurun</li>
          <li>E-posta doğrulamasını tamamlayın</li>
          <li>Giriş yaparak platformu kullanmaya başlayın</li>
        </ol>
        
        <h3>2. İlan Ekleme</h3>
        <p>Yeni ilan eklemek için:</p>
        <ol>
          <li>"Emlak Havuzu" menüsüne gidin</li>
          <li>"Yeni İlan Ekle" butonuna tıklayın</li>
          <li>Mülk bilgilerini detaylı olarak doldurun</li>
          <li>Fotoğrafları yükleyin</li>
          <li>Haritadan konumu işaretleyin</li>
          <li>"İlanı Yayınla" butonuna tıklayın</li>
        </ol>
        
        <h3>3. Rayiç Değer Sistemi</h3>
        <p>Her ilan için fiyat değerlendirmesi yapabilirsiniz:</p>
        <ul>
          <li><strong>Değerinde:</strong> Fiyat piyasa değerine uygun</li>
          <li><strong>Yüksek:</strong> Fiyat piyasa değerinin üzerinde</li>
        </ul>
        
        <h3>4. Özel Satış Modelleri</h3>
        <ul>
          <li><strong>Takas:</strong> Mülk takası için teklif verin</li>
          <li><strong>Paylı Satış:</strong> Mülkün belirli paylarını satın alın</li>
          <li><strong>Açık Artırma:</strong> Artırma usulü ile teklif verin</li>
        </ul>
        
        <h3>5. İstatistikler</h3>
        <p>Canlı piyasa verilerini "İstatistikler" sayfasından takip edebilirsiniz.</p>
        
        <h3>6. Kategori Bazlı Kullanım Rehberi</h3>
        
        <h4>🏠 KONUT İlanları</h4>
        <div style="background: #f0f9ff; padding: 15px; border-radius: 8px; margin: 10px 0;">
          <p><strong>Konut ilanı eklerken dikkat edilecekler:</strong></p>
          <ul>
            <li><strong>Konut Tipi:</strong> Daire, Villa, Müstakil Ev, Residence vb. seçiniz</li>
            <li><strong>Oda Sayısı:</strong> 1+1, 2+1, 3+1 formatında belirtiniz</li>
            <li><strong>Bina Yaşı:</strong> Yapım yılından itibaren hesaplayınız</li>
            <li><strong>Fotoğraflar:</strong> Salon, yatak odaları, mutfak, banyo görsellerini ekleyiniz</li>
          </ul>
          <p><em>💡 İpucu: Konut ilanlarında rayiç oylaması çok önemlidir. Diğer uzmanların değerlendirmelerini dikkate alınız.</em></p>
        </div>
        
        <h4>🏗️ ARSA İlanları</h4>
        <div style="background: #f0fdf4; padding: 15px; border-radius: 8px; margin: 10px 0;">
          <p><strong>Arsa ilanı eklerken dikkat edilecekler:</strong></p>
          <ul>
            <li><strong>Ada/Parsel No:</strong> Tapu bilgilerinden doğru şekilde giriniz</li>
            <li><strong>İmar Durumu:</strong> Konut, Ticaret, Sanayi vb. imar planını belirtiniz</li>
            <li><strong>KAKS (Emsal):</strong> İmar planındaki emsal oranını seçiniz</li>
            <li><strong>Gabari:</strong> Maksimum yapı yüksekliğini belirtiniz</li>
            <li><strong>Tapu Durumu:</strong> Hisseli, Müstakil, Kat İrtifakı vb. durumu seçiniz</li>
          </ul>
          <p><em>💡 İpucu: Arsa fotoğraflarında sınırları, çevreyi ve ulaşım imkanlarını gösteriniz.</em></p>
        </div>
        
        <h4>🌾 TARLA İlanları</h4>
        <div style="background: #fffbeb; padding: 15px; border-radius: 8px; margin: 10px 0;">
          <p><strong>Tarla ilanı eklerken dikkat edilecekler:</strong></p>
          <ul>
            <li><strong>Ada/Parsel No:</strong> Tarım arazisi tapu bilgilerini giriniz</li>
            <li><strong>İmar Durumu:</strong> Tarım, Turizm vb. kullanım alanını belirtiniz</li>
            <li><strong>Toprak Kalitesi:</strong> Açıklama bölümünde toprak yapısını belirtiniz</li>
            <li><strong>Su Kaynağı:</strong> Sulama imkanları hakkında bilgi veriniz</li>
            <li><strong>Ulaşım:</strong> Tarla yolları ve ana yola mesafeyi belirtiniz</li>
          </ul>
          <p><em>💡 İpucu: Tarla fotoğraflarında toprak kalitesi, su kaynakları ve çevre arazileri gösteriniz.</em></p>
        </div>
        
        <h4>🏢 İŞ YERİ İlanları</h4>
        <div style="background: #faf5ff; padding: 15px; border-radius: 8px; margin: 10px 0;">
          <p><strong>İş yeri ilanı eklerken dikkat edilecekler:</strong></p>
          <ul>
            <li><strong>Gayrimenkul Türü:</strong> Dükkan, Ofis, Plaza, Depo vb. seçiniz</li>
            <li><strong>Kullanım Durumu:</strong> Boş, Kiracılı, Kullanımda durumunu belirtiniz</li>
            <li><strong>Kat Bilgileri:</strong> Bulunduğu kat ve toplam kat sayısını giriniz</li>
            <li><strong>Ruhsat Durumu:</strong> İşletme ruhsatı bilgilerini ekleyiniz</li>
            <li><strong>Lokasyon:</strong> İşlek cadde, AVM içi vb. konum avantajlarını vurgulayınız</li>
          </ul>
          <p><em>💡 İpucu: İş yeri fotoğraflarında vitrin, iç mekan, çevre işletmeleri ve müşteri potansiyelini gösteriniz.</em></p>
        </div>
        
        <h3>7. Özel Satış Modelleri Detaylı Kullanım</h3>
        
        <h4>🔄 TAKAS Sistemi</h4>
        <div style="background: #fef3c7; padding: 15px; border-radius: 8px; margin: 10px 0;">
          <p><strong>Takas ilanı oluştururken:</strong></p>
          <ol>
            <li>İlan eklerken "Satış Türü" olarak "Takas" seçiniz</li>
            <li>Takas detayları bölümünde istediğiniz mülk tipini belirtiniz</li>
            <li>Takas türünü seçiniz: Taşınmaz+Nakit, Taşınmaz+Altın, Taşınmaz+Araç, Sadece Taşınmaz</li>
            <li>Teklif edilen mülkün özelliklerini detaylı doldurunuz</li>
          </ol>
          <p><em>🎯 Örnek: "3+1 daire karşılığında arsa + 500.000 TL nakit takas edilir"</em></p>
        </div>
        
        <h4>👥 PAYLI SATIŞ Sistemi</h4>
        <div style="background: #dbeafe; padding: 15px; border-radius: 8px; margin: 10px 0;">
          <p><strong>Paylı satış ilanı oluştururken:</strong></p>
          <ol>
            <li>İlan eklerken "Satış Türü" olarak "Paylı" seçiniz</li>
            <li>Toplam pay sayısını belirleyiniz (2-100 arası)</li>
            <li>Pay başına düşen fiyat otomatik hesaplanacaktır</li>
            <li>Alıcılar istedikleri pay sayısını satın alabilecektir</li>
          </ol>
          <p><em>🎯 Örnek: "15M TL'lik plaza 10 paya bölünür, pay başına 1.5M TL"</em></p>
        </div>
        
        <h4>⚖️ AÇIK ARTIRMA Sistemi</h4>
        <div style="background: #fef2f2; padding: 15px; border-radius: 8px; margin: 10px 0;">
          <p><strong>Açık artırma ilanı oluştururken:</strong></p>
          <ol>
            <li>İlan eklerken "Satış Türü" olarak "Açık Artırma" seçiniz</li>
            <li>Başlangıç ve bitiş tarihlerini belirleyiniz</li>
            <li>Başlangıç fiyatını ve minimum artırım tutarını giriniz</li>
            <li>Sistem otomatik olarak en yüksek teklifi takip edecektir</li>
          </ol>
          <p><em>🎯 Örnek: "3.8M TL başlangıç, 50K TL minimum artırım, 7 gün süre"</em></p>
        </div>
        
        <h3>8. Komisyon Sistemi Kullanımı</h3>
        <div style="background: #f3f4f6; padding: 15px; border-radius: 8px; margin: 10px 0;">
          <p><strong>Komisyon türleri ve anlamları:</strong></p>
          <ul>
            <li><strong>%10-%100:</strong> Belirtilen oranda komisyon paylaşımı</li>
            <li><strong>Eşit Pay:</strong> Komisyon alıcı ve satıcı arasında eşit bölünür</li>
            <li><strong>Komisyonsuz:</strong> Hiç komisyon alınmayacaktır</li>
            <li><strong>Ofis Mülkü %5-35:</strong> Ofise ait mülklerde kar payı sistemi</li>
          </ul>
          <p><em>💰 Not: Komisyon ücreti alanına TL cinsinden tutarı girebilirsiniz.</em></p>
        </div>
        
        <h3>9. Harita ve Konum Sistemi</h3>
        <div style="background: #ecfdf5; padding: 15px; border-radius: 8px; margin: 10px 0;">
          <p><strong>Konum belirleme adımları:</strong></p>
          <ol>
            <li>İlan eklerken "Haritadan Seç" butonuna tıklayınız</li>
            <li>Açılan haritada şehir adı ile arama yapabilirsiniz</li>
            <li>Hızlı erişim butonlarını kullanarak büyük şehirlere geçiş yapabilirsiniz</li>
            <li>Harita üzerinde tam konuma tıklayarak işaretleyiniz</li>
            <li>"Konumu Seç" butonuna tıklayarak onaylayınız</li>
          </ol>
          <p><em>🗺️ İpucu: Doğru konum seçimi, harita görünümünde ve istatistiklerde önemli rol oynar.</em></p>
        </div>
        
        <h3>10. Rayiç Oylaması Sistemi</h3>
        <div style="background: #fef3c7; padding: 15px; border-radius: 8px; margin: 10px 0;">
          <p><strong>Fiyat değerlendirmesi nasıl yapılır:</strong></p>
          <ul>
            <li><strong>"Değerinde" Oyu:</strong> Fiyat piyasa değerine uygun (+10 puan)</li>
            <li><strong>"Yüksek" Oyu:</strong> Fiyat piyasa değerinin üzerinde (-5 puan)</li>
          </ul>
          <p>Bu oylamalar bölgesel istatistiklerde kullanılır ve mahalle puanlamasını etkiler.</p>
          <p><em>📊 Etki: Rayiç oylamaları "İstatistikler" sayfasındaki bölge sıralamasında kullanılır.</em></p>
        </div>
        
        <h3>11. Acil Aranan Mülkler</h3>
        <div style="background: #ddd6fe; padding: 15px; border-radius: 8px; margin: 10px 0;">
          <p><strong>Mülk arama talebi oluştururken:</strong></p>
          <ol>
            <li>"Acil Aranan Mülkler" sayfasına gidiniz</li>
            <li>"Yeni Arama Ekle" butonuna tıklayınız</li>
            <li>Mülk tipini seçiniz (Konut, Arsa, Tarla, İş Yeri)</li>
            <li>Konum bilgilerini (İl, İlçe, Mahalle) doldurunuz</li>
            <li>Fiyat aralığı ve metrekare bilgilerini giriniz</li>
            <li>Detaylı açıklama yazınız</li>
          </ol>
          <p><em>🔍 Özellik: "Uygun İlan Bul" butonu ile otomatik eşleştirme yapılır.</em></p>
        </div>
        
        <h3>12. Rayiç Değer Talebi</h3>
        <div style="background: #fce7f3; padding: 15px; border-radius: 8px; margin: 10px 0;">
          <p><strong>Mülkünüzün değerini öğrenmek için:</strong></p>
          <ol>
            <li>"Rayiç Talepleri" sayfasına gidiniz</li>
            <li>"Yeni Rayiç Talebi" butonuna tıklayınız</li>
            <li>Mülk tipini ve detaylarını doldurunuz</li>
            <li>Tahmini fiyatınızı giriniz</li>
            <li>Haritadan konumu işaretleyiniz</li>
            <li>Diğer uzmanlardan değerlendirme bekleyiniz</li>
          </ol>
          <p><em>💎 Avantaj: Birden fazla uzman görüşü alarak doğru fiyat belirleyebilirsiniz.</em></p>
        </div>
        
        <h3>13. Satış Bildirimi Sistemi</h3>
        <div style="background: #f0fdf4; padding: 15px; border-radius: 8px; margin: 10px 0;">
          <p><strong>Satış gerçekleştirdiğinizde:</strong></p>
          <ol>
            <li>"Satış Bildirimleri" sayfasına gidiniz</li>
            <li>"Yeni Bildirim" butonuna tıklayınız</li>
            <li>Satılan mülkün tipini seçiniz</li>
            <li>Konum bilgilerini ve harita konumunu belirleyiniz</li>
            <li>Gerçek satış fiyatını ve metrekareyi giriniz</li>
            <li>Satış tarihini belirleyiniz</li>
          </ol>
          <p><em>📈 Önemli: Bu bildirimler otomatik olarak bölgesel istatistiklere yansır ve piyasa analizinde kullanılır.</em></p>
        </div>
        
        <h3>14. İstatistik Sistemi Kullanımı</h3>
        <div style="background: #f0f9ff; padding: 15px; border-radius: 8px; margin: 10px 0;">
          <p><strong>Veriye dayalı bölge analizi:</strong></p>
          <ul>
            <li><strong>Canlı Puanlama:</strong> Her 10 saniyede güncellenen dinamik sıralama</li>
            <li><strong>Veri Kaynakları:</strong> Rayiç oylamaları, satış bildirimleri, rayiç talepleri, acil aramalar</li>
            <li><strong>Puanlama Sistemi:</strong>
              <ul>
                <li>Rayiç Oylaması: "Değerinde" +10p, "Yüksek" -5p</li>
                <li>Satış Bildirimi: Her satış +25p</li>
                <li>Rayiç Talebi: Talep üstü ortalama +15p, altı -10p</li>
                <li>Acil Arama: Her talep +20p</li>
              </ul>
            </li>
          </ul>
          <p><em>📊 Kullanım: Bu veriler yatırım kararlarınızda size rehberlik eder.</em></p>
        </div>
        
        <h3>15. Harita Görünümü Kullanımı</h3>
        <div style="background: #ecfdf5; padding: 15px; border-radius: 8px; margin: 10px 0;">
          <p><strong>Harita özelliklerini kullanmak için:</strong></p>
          <ul>
            <li><strong>Otomatik Odaklanma:</strong> En çok satış yapılan bölgeye otomatik zoom</li>
            <li><strong>Satış Yoğunluk Bölgeleri:</strong> Kırmızı işaretler en aktif alanları gösterir</li>
            <li><strong>İlan Konumları:</strong> Mavi işaretler aktif ilanları gösterir</li>
            <li><strong>Detaylı Bilgi:</strong> İşaretlere tıklayarak detaylı bilgi alabilirsiniz</li>
          </ul>
          <p><em>🗺️ Avantaj: Piyasa dinamiklerini görsel olarak takip edebilirsiniz.</em></p>
        </div>
        
        <h3>16. Mesajlaşma Sistemi</h3>
        <div style="background: #f3f4f6; padding: 15px; border-radius: 8px; margin: 10px 0;">
          <p><strong>İlan sahipleri ile iletişim:</strong></p>
          <ol>
            <li>İlan kartında "İletişime Geç" butonuna tıklayınız</li>
            <li>Otomatik olarak mesajlaşma sayfasına yönlendirilirsiniz</li>
            <li>Sol taraftan kişi seçerek sohbet başlatabilirsiniz</li>
            <li>Anlık mesajlaşma ile hızlı iletişim kurabilirsiniz</li>
          </ol>
          <p><em>💬 İpucu: Profesyonel ve net mesajlar yazarak güven oluşturunuz.</em></p>
        </div>
        
        <h3>17. Destek Sistemi</h3>
        <div style="background: #fef2f2; padding: 15px; border-radius: 8px; margin: 10px 0;">
          <p><strong>Teknik destek almak için:</strong></p>
          <ol>
            <li>"Destek" sayfasına gidiniz</li>
            <li>"Yeni Destek Talebi" butonuna tıklayınız</li>
            <li>Kategori seçiniz: Teknik, Faturalama, Genel, Özellik, Hata</li>
            <li>Öncelik seviyesini belirleyiniz</li>
            <li>Sorununuzu detaylı açıklayınız</li>
          </ol>
          <p><em>🆘 Acil Durum: Telefon (0850 123 45 67) veya e-posta (destek@webyasoft.com) ile ulaşabilirsiniz.</em></p>
        </div>
        
        <h3>18. Mobil Kullanım İpuçları</h3>
        <div style="background: #f0f9ff; padding: 15px; border-radius: 8px; margin: 10px 0;">
          <p><strong>Mobil cihazlarda platform kullanımı:</strong></p>
          <ul>
            <li><strong>Menü:</strong> Sol üst köşedeki hamburger menüyü kullanınız</li>
            <li><strong>Fotoğraf:</strong> Kameradan direkt çekerek yükleyebilirsiniz</li>
            <li><strong>Konum:</strong> GPS ile otomatik konum alabilirsiniz</li>
            <li><strong>Arama:</strong> Sesli arama özelliğini kullanabilirsiniz</li>
          </ul>
          <p><em>📱 Optimizasyon: Platform tüm cihazlarda sorunsuz çalışacak şekilde tasarlanmıştır.</em></p>
        </div>
      `,
      category: 'REHBER',
      isActive: true,
      order: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: '8',
      title: 'Sıkça Sorulan Sorular',
      slug: 'sss',
      content: `
        <h2>Sıkça Sorulan Sorular</h2>
        
        <h3>Genel Sorular</h3>
        
        <h4>Platform ücretsiz mi?</h4>
        <p>Temel özellikler ücretsizdir. Premium özellikler için ücretli paketlerimiz mevcuttur.</p>
        
        <h4>Kaç ilan ekleyebilirim?</h4>
        <p>Ücretsiz hesapla 10 ilan, premium hesapla sınırsız ilan ekleyebilirsiniz.</p>
        
        <h4>İlanlarım ne kadar süre yayında kalır?</h4>
        <p>İlanlar varsayılan olarak 90 gün yayında kalır. İsterseniz daha erken kaldırabilirsiniz.</p>
        
        <h3>Teknik Sorular</h3>
        
        <h4>Fotoğraf yükleyemiyorum, ne yapmalıyım?</h4>
        <p>Fotoğrafların JPG veya PNG formatında ve 5MB'dan küçük olduğundan emin olun.</p>
        
        <h4>Harita üzerinde konum işaretleyemiyorum?</h4>
        <p>Tarayıcınızın konum erişim iznini kontrol edin veya manuel olarak koordinat girin.</p>
        
        <h4>Şifremi unuttum, nasıl sıfırlayabilirim?</h4>
        <p>Giriş sayfasında "Şifremi Unuttum" linkine tıklayarak şifre sıfırlama e-postası alabilirsiniz.</p>
        
        <h3>İş Süreçleri</h3>
        
        <h4>Komisyon nasıl hesaplanır?</h4>
        <p>Komisyon oranları ilan tipine göre değişir. Detaylar için komisyon ayarlarını kontrol edin.</p>
        
        <h4>Paylı satışta nasıl pay satın alabilirim?</h4>
        <p>Paylı satış ilanında istediğiniz pay sayısını seçip "Paya Katıl" butonuna tıklayın.</p>
        
        <h4>Takas teklifim nasıl değerlendirilir?</h4>
        <p>Takas teklifleriniz mülk sahibine iletilir ve 7 gün içinde yanıtlanır.</p>
      `,
      category: 'REHBER',
      isActive: true,
      order: 2,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: '9',
      title: 'API Dokümantasyonu',
      slug: 'api-dokumantasyonu',
      content: `
        <h2>API Dokümantasyonu</h2>
        <p>Geliştiriciler için API entegrasyon rehberi</p>
        
        <h3>Kimlik Doğrulama</h3>
        <p>API'ye erişim için API anahtarı gereklidir:</p>
        <pre><code>Authorization: Bearer YOUR_API_KEY</code></pre>
        
        <h3>Temel Endpoint'ler</h3>
        
        <h4>İlanları Listele</h4>
        <pre><code>GET /api/properties
        
Parametreler:
- page: Sayfa numarası (varsayılan: 1)
- limit: Sayfa başına kayıt (varsayılan: 20)
- type: Mülk tipi (KONUT, ARSA, TARLA, IS_YERI)
- city: Şehir filtresi</code></pre>
        
        <h4>İlan Detayı</h4>
        <pre><code>GET /api/properties/{id}</code></pre>
        
        <h4>Yeni İlan Ekleme</h4>
        <pre><code>POST /api/properties
        
Body:
{
  "title": "İlan başlığı",
  "description": "İlan açıklaması",
  "price": 1500000,
  "propertyType": "KONUT",
  "city": "İstanbul",
  "district": "Kadıköy"
}</code></pre>
        
        <h3>Hata Kodları</h3>
        <ul>
          <li><strong>400:</strong> Geçersiz istek</li>
          <li><strong>401:</strong> Yetkisiz erişim</li>
          <li><strong>404:</strong> Kaynak bulunamadı</li>
          <li><strong>500:</strong> Sunucu hatası</li>
        </ul>
        
        <h3>Rate Limiting</h3>
        <p>API kullanımı dakikada 100 istek ile sınırlıdır.</p>
        
        <h3>Destek</h3>
        <p>API ile ilgili sorularınız için: <strong>api@webyasoft.com</strong></p>
      `,
      category: 'REHBER',
      isActive: true,
      order: 3,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ]);

  const getPageBySlug = (slug: string) => {
    return pages.find(page => page.slug === slug && page.isActive);
  };

  const getPagesByCategory = (category: string) => {
    return pages
      .filter(page => page.category === category && page.isActive)
      .sort((a, b) => a.order - b.order);
  };

  const createPage = async (pageData: Omit<Page, 'id' | 'createdAt' | 'updatedAt'>) => {
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const newPage: Page = {
      ...pageData,
      id: `page-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    setPages(prev => [...prev, newPage]);
    setLoading(false);
    return newPage;
  };

  const updatePage = async (id: string, pageData: Partial<Page>) => {
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const updatedPages = pages.map(page => 
      page.id === id 
        ? { ...page, ...pageData, updatedAt: new Date().toISOString() } 
        : page
    );
    
    setPages(updatedPages);
    setLoading(false);
    return updatedPages.find(p => p.id === id)!;
  };

  const deletePage = async (id: string) => {
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setPages(prev => prev.filter(page => page.id !== id));
    setLoading(false);
  };

  const value = {
    pages,
    getPageBySlug,
    getPagesByCategory,
    createPage,
    updatePage,
    deletePage,
    loading,
  };

  return <PagesContext.Provider value={value}>{children}</PagesContext.Provider>;
};

export const usePages = () => {
  const context = useContext(PagesContext);
  if (context === undefined) {
    throw new Error('usePages must be used within a PagesProvider');
  }
  return context;
};