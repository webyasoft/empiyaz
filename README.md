# Webyasoft - Emlak Piyasa Yazılımı

Modern emlak sektörü için geliştirilmiş kapsamlı platform. Kahta Emlakçılar Derneği üyeleri için özel olarak tasarlanmıştır.

## 🚀 Özellikler

### 📋 Temel Özellikler
- **Emlak İlan Yönetimi**: Konut, Arsa, Tarla, İş Yeri kategorilerinde ilan ekleme/düzenleme
- **Gelişmiş Arama ve Filtreleme**: Konum, fiyat, alan bazlı detaylı filtreleme
- **Harita Entegrasyonu**: OpenStreetMap ile konum belirleme ve görüntüleme
- **Rayiç Oylaması**: Fiyat değerlendirme sistemi ile piyasa analizi

### 🔄 Özel Satış Modelleri
- **Takas Sistemi**: Mülk takası teklifleri ve yönetimi
- **Paylı Satış**: Mülkün paylar halinde satışı
- **Açık Artırma**: Canlı artırma sistemi
- **Normal Satış**: Geleneksel satış modeli

### 📊 Analiz ve İstatistikler
- **Veriye Dayalı Bölge Puanlaması**: Canlı güncellenen mahalle analizleri
- **Satış Bildirimleri**: Gerçekleşen satışların takibi
- **Piyasa Trendleri**: Fiyat değişimleri ve pazar analizi
- **Rayiç Değer Sistemi**: Uzman görüşleri ile değer belirleme

### 💬 İletişim ve Destek
- **Mesajlaşma Sistemi**: Kullanıcılar arası anlık iletişim
- **Destek Merkezi**: Ticket sistemi ile teknik destek
- **Duyuru Sistemi**: Sistem bildirimleri ve önemli duyurular
- **Emlak Ofis Rehberi**: Tüm üyelerin iletişim bilgileri

### 🛡️ Güvenlik ve Yönetim
- **Kullanıcı Yetkilendirme**: Admin ve normal kullanıcı rolleri
- **Veri Güvenliği**: RLS (Row Level Security) ile korumalı veriler
- **İçerik Yönetimi**: CMS sistemi ile sayfa yönetimi
- **Adres Yönetimi**: Türkiye adres hiyerarşisi

## 🛠️ Teknoloji Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS
- **Backend**: Supabase (PostgreSQL)
- **Haritalar**: React Leaflet, OpenStreetMap
- **Grafikler**: Chart.js, React Chart.js 2
- **PDF**: jsPDF
- **Excel**: XLSX
- **Routing**: React Router DOM
- **Forms**: React Hook Form
- **Icons**: Lucide React

## 📦 Kurulum

### Gereksinimler
- Node.js 18+
- npm 8+
- Supabase hesabı

### Adımlar

1. **Projeyi klonlayın**
```bash
git clone [repository-url]
cd realestate-platform
```

2. **Bağımlılıkları yükleyin**
```bash
npm install
```

3. **Supabase kurulumu**
   - Supabase hesabı oluşturun
   - Yeni proje oluşturun
   - `.env` dosyasını düzenleyin:
```env
VITE_SUPABASE_URL=your-project-url
VITE_SUPABASE_ANON_KEY=your-anon-key
```

4. **Veritabanını kurun**
   - Supabase SQL Editor'da `supabase/migrations/create_complete_schema.sql` dosyasını çalıştırın
   - Bu dosya tüm tabloları, örnek verileri ve güvenlik politikalarını oluşturacaktır

5. **Uygulamayı başlatın**
```bash
npm run dev
```

## 🗄️ Veritabanı Yapısı

### Ana Tablolar
- `users` - Kullanıcı hesapları ve profilleri
- `properties` - Emlak ilanları ve detayları
- `property_requests` - Mülk arama talepleri
- `price_estimations` - Rayiç değer talepleri
- `sale_notifications` - Satış bildirimleri
- `exchange_offers` - Takas teklifleri
- `auction_bids` - Açık artırma teklifleri
- `shared_sale_offers` - Paylı satış teklifleri

### Destek Tabloları
- `addresses`, `districts`, `neighborhoods` - Adres hiyerarşisi
- `price_ratings` - Fiyat oylamaları
- `messages` - Mesajlaşma sistemi
- `support_tickets`, `support_responses` - Destek sistemi
- `announcements` - Duyuru sistemi
- `pages` - İçerik yönetimi

## 👥 Kullanıcı Rolleri

### Admin Kullanıcı
- **E-posta**: admin@webyasoft.com
- **Şifre**: webyasoft2024!
- **Yetkiler**: Tüm sistem yönetimi, kullanıcı onaylama, içerik yönetimi

### Normal Kullanıcılar
Kayıt sistemi ile yeni kullanıcılar eklenebilir. Örnek kullanıcılar:
- ahmet@emlak.com / emlak123
- ayse@emlak.com / emlak123
- mehmet@emlak.com / emlak123

## 🌐 Deployment

### Netlify Deployment
```bash
npm run build
```
Build edilen `dist` klasörünü Netlify'a yükleyin.

### Sunucu Gereksinimleri
- **CPU**: 2-CPU (✅ Yeterli)
- **RAM**: 4 GB (✅ Yeterli)
- **Disk**: 10 GB (✅ Yeterli - uygulama ~50MB)
- **Trafik**: 250 GB/ay (✅ Yeterli)
- **Dosya**: 250.000 adet (✅ Yeterli)
- **Veritabanı**: MySQL/PostgreSQL (✅ Supabase ile uyumlu)

### Canlı Ortam Ayarları
1. Supabase production URL'lerini `.env` dosyasına ekleyin
2. Domain ayarlarını yapın
3. SSL sertifikası aktif edin
4. CORS ayarlarını kontrol edin

## 📱 Özellik Detayları

### Rayiç Oylaması Sistemi
- Her ilan için "Değerinde" (+10 puan) veya "Yüksek" (-5 puan) oylaması
- Bölgesel istatistiklerde otomatik puanlama
- Piyasa analizi için veri toplama

### Veriye Dayalı İstatistikler
- Gerçek zamanlı bölge puanlaması (10 saniyede güncelleme)
- Satış yoğunluk haritası
- Fiyat trend analizi
- Pazar aktivite göstergeleri

### Özel Satış Modelleri
- **Takas**: Mülk + nakit/altın/araç kombinasyonları
- **Paylı Satış**: 2-100 pay arası bölünebilir satış
- **Açık Artırma**: Zamanlı artırma sistemi

## 🔧 Geliştirme

### Kod Yapısı
```
src/
├── components/     # Yeniden kullanılabilir bileşenler
├── contexts/       # React Context API
├── data/          # Mock veriler ve sabitler
├── hooks/         # Custom React hooks
├── layouts/       # Sayfa düzenleri
├── lib/           # Yardımcı kütüphaneler
├── pages/         # Sayfa bileşenleri
└── types/         # TypeScript tip tanımları
```

### Önemli Dosyalar
- `src/contexts/PropertyContext.tsx` - Ana veri yönetimi
- `src/contexts/AuthContext.tsx` - Kullanıcı yetkilendirme
- `src/lib/db.ts` - Veritabanı işlemleri
- `supabase/migrations/` - Veritabanı şemaları

## 📞 Destek

- **E-posta**: destek@webyasoft.com
- **Telefon**: +90 850 123 45 67
- **Çalışma Saatleri**: Pazartesi-Cuma 09:00-18:00

## 📄 Lisans

Bu yazılım Webyasoft tarafından geliştirilmiştir. Tüm hakları saklıdır.

---

**Webyasoft** - Emlak sektörüne yönelik modern yazılım çözümleri