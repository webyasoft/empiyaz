# Deployment Rehberi - Webyasoft Emlak Piyasa Yazılımı

Bu rehber, uygulamanın sunucunuza kurulumu için detaylı adımları içerir.

## 🖥️ Sunucu Gereksinimleri

Mevcut sunucu spesifikasyonlarınız:
- ✅ **2-CPU** - Yeterli (React SPA için)
- ✅ **4 GB RAM** - Yeterli 
- ✅ **10 GB Disk** - Yeterli (uygulama ~50MB)
- ✅ **250 GB Aylık Trafik** - Yeterli
- ✅ **250.000 Dosya Limiti** - Yeterli
- ✅ **LSCache** - Performans artışı sağlar
- ✅ **Limitsiz MySQL** - Supabase PostgreSQL ile uyumlu
- ✅ **Subdomain** - Alt domain kullanımı mümkün

## 🚀 Hızlı Kurulum (Önerilen)

### 1. Supabase Kurulumu
```bash
# 1. https://supabase.com adresinden ücretsiz hesap oluşturun
# 2. "New Project" ile yeni proje oluşturun
# 3. Project Settings > API'den URL ve Key'leri alın
```

### 2. Veritabanı Kurulumu
```sql
-- Supabase SQL Editor'da aşağıdaki dosyayı çalıştırın:
-- supabase/migrations/create_complete_schema.sql

-- Bu dosya şunları oluşturur:
-- ✅ Tüm tabloları (17 tablo)
-- ✅ Güvenlik politikalarını (RLS)
-- ✅ Örnek verileri (kullanıcılar, ilanlar, vb.)
-- ✅ İndeksleri (performans için)
-- ✅ Trigger'ları (otomatik işlemler)
```

### 3. Uygulama Dosyalarını Yükleme
```bash
# Build edilen dosyaları sunucunuza yükleyin
npm run build

# dist/ klasörünün içeriğini web root'a kopyalayın
# Örnek: public_html/ veya htdocs/
```

### 4. Environment Ayarları
```bash
# .env dosyasını oluşturun ve Supabase bilgilerinizi ekleyin
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

## 🔧 Detaylı Kurulum

### Adım 1: Supabase Proje Kurulumu

1. **Hesap Oluşturma**
   - https://supabase.com adresine gidin
   - "Start your project" ile ücretsiz hesap oluşturun
   - E-posta doğrulamasını tamamlayın

2. **Proje Oluşturma**
   - Dashboard'da "New Project" tıklayın
   - Proje adı: `webyasoft-emlak`
   - Veritabanı şifresi: Güçlü bir şifre belirleyin
   - Bölge: Europe (Frankfurt) - Türkiye'ye en yakın
   - "Create new project" tıklayın

3. **API Bilgilerini Alma**
   - Project Settings > API menüsüne gidin
   - `Project URL` ve `anon public` key'i kopyalayın

### Adım 2: Veritabanı Şeması Kurulumu

1. **SQL Editor'ı Açın**
   - Sol menüden "SQL Editor" seçin
   - "New query" tıklayın

2. **Şema Dosyasını Çalıştırın**
   - `supabase/migrations/create_complete_schema.sql` dosyasının içeriğini kopyalayın
   - SQL Editor'a yapıştırın
   - "Run" butonuna tıklayın

3. **Kurulum Doğrulaması**
   - Table Editor'da tabloların oluştuğunu kontrol edin
   - Authentication > Users'da örnek kullanıcıları görün

### Adım 3: Uygulama Build ve Deploy

1. **Environment Dosyası**
```env
# .env dosyası oluşturun
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

2. **Build İşlemi**
```bash
npm install
npm run build
```

3. **Dosya Yükleme**
   - `dist/` klasörünün tüm içeriğini sunucunuzun web root dizinine kopyalayın
   - Genellikle `public_html/` veya `htdocs/` klasörü

### Adım 4: Web Sunucu Ayarları

#### Apache (.htaccess)
```apache
# .htaccess dosyası oluşturun
RewriteEngine On
RewriteBase /

# Handle Angular and React Router
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule . /index.html [L]

# Enable compression
<IfModule mod_deflate.c>
    AddOutputFilterByType DEFLATE text/plain
    AddOutputFilterByType DEFLATE text/html
    AddOutputFilterByType DEFLATE text/xml
    AddOutputFilterByType DEFLATE text/css
    AddOutputFilterByType DEFLATE application/xml
    AddOutputFilterByType DEFLATE application/xhtml+xml
    AddOutputFilterByType DEFLATE application/rss+xml
    AddOutputFilterByType DEFLATE application/javascript
    AddOutputFilterByType DEFLATE application/x-javascript
</IfModule>

# Cache static assets
<IfModule mod_expires.c>
    ExpiresActive on
    ExpiresByType text/css "access plus 1 year"
    ExpiresByType application/javascript "access plus 1 year"
    ExpiresByType image/png "access plus 1 year"
    ExpiresByType image/jpg "access plus 1 year"
    ExpiresByType image/jpeg "access plus 1 year"
</IfModule>
```

#### Nginx
```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /path/to/dist;
    index index.html;

    # Handle React Router
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Cache static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Gzip compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;
}
```

## 🔐 Güvenlik Ayarları

### Supabase Güvenlik
- RLS (Row Level Security) tüm tablolarda aktif
- JWT tabanlı kimlik doğrulama
- API rate limiting aktif
- HTTPS zorunlu

### Uygulama Güvenliği
- XSS koruması
- CSRF koruması
- Güvenli şifre hashleme
- Input validation

## 👤 İlk Kullanım

### Admin Girişi
- **URL**: `https://your-domain.com/login`
- **E-posta**: `admin@webyasoft.com`
- **Şifre**: `webyasoft2024!`

### İlk Ayarlar
1. Admin paneline giriş yapın
2. Kullanıcı Yönetimi'nden yeni kullanıcılar ekleyin
3. Sayfa Yönetimi'nden kurumsal sayfaları düzenleyin
4. Adres Yönetimi'nden yerel adres verilerini güncelleyin

## 📊 Örnek Veriler

Sistem aşağıdaki örnek verilerle gelir:
- **5 Kullanıcı**: 1 admin + 4 emlak uzmanı
- **5 Emlak İlanı**: Farklı kategorilerde örnek ilanlar
- **3 Satış Bildirimi**: İstatistik verileri için
- **2 Rayiç Talebi**: Değerlendirme sistemi için
- **3 Mülk Arama Talebi**: Acil aranan mülkler için
- **Kurumsal Sayfalar**: Hakkımızda, İletişim, Gizlilik vb.

## 🔄 Veri Yedekleme

### Otomatik Yedekleme (Supabase)
- Günlük otomatik yedekleme
- Point-in-time recovery
- Cross-region backup

### Manuel Yedekleme
```bash
# Supabase CLI ile yedekleme
supabase db dump --file backup.sql

# Restore işlemi
supabase db reset --file backup.sql
```

## 📈 Performans Optimizasyonu

### Frontend
- Code splitting aktif
- Lazy loading
- Image optimization
- Bundle size optimization

### Backend
- Database indexing
- Query optimization
- Connection pooling
- Cache headers

### CDN Ayarları
```bash
# Static asset'ler için CDN kullanımı önerilir
# Cloudflare, AWS CloudFront, vb.
```

## 🐛 Sorun Giderme

### Yaygın Sorunlar

1. **Supabase Bağlantı Hatası**
   - `.env` dosyasındaki URL ve key'leri kontrol edin
   - Supabase projesinin aktif olduğunu doğrulayın

2. **Routing Sorunları**
   - `.htaccess` dosyasının doğru yapılandırıldığını kontrol edin
   - Web sunucusunun rewrite module'ünün aktif olduğunu doğrulayın

3. **Performans Sorunları**
   - Browser cache'i temizleyin
   - Network sekmesinde yavaş yüklenen kaynakları kontrol edin

### Log Kontrolü
```bash
# Browser Console
F12 > Console sekmesi

# Supabase Logs
Supabase Dashboard > Logs sekmesi

# Server Logs
tail -f /var/log/apache2/error.log
# veya
tail -f /var/log/nginx/error.log
```

## 📞 Teknik Destek

### Acil Durumlar
- **Telefon**: +90 850 123 45 67
- **E-posta**: destek@webyasoft.com

### Geliştirici Desteği
- **E-posta**: dev@webyasoft.com
- **GitHub Issues**: [Repository URL]

### Dokümantasyon
- **API Docs**: `/sayfa/api-dokumantasyonu`
- **Kullanım Kılavuzu**: `/sayfa/kullanim-kilavuzu`

---

## ✅ Kurulum Kontrol Listesi

- [ ] Supabase hesabı oluşturuldu
- [ ] Proje oluşturuldu ve API bilgileri alındı
- [ ] Veritabanı şeması çalıştırıldı
- [ ] `.env` dosyası yapılandırıldı
- [ ] Uygulama build edildi
- [ ] Dosyalar sunucuya yüklendi
- [ ] Web sunucu ayarları yapıldı
- [ ] SSL sertifikası aktif edildi
- [ ] Admin girişi test edildi
- [ ] Örnek veriler kontrol edildi

**🎉 Kurulum tamamlandı! Uygulamanız kullanıma hazır.**