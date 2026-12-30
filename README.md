# Tarih Merkezi — yayınlama paketi

Bu proje Next.js + Supabase ile gerçek internette yayınlanmaya hazır bir başlangıçtır. Kalıcı yazılar Supabase veritabanında, videolar Supabase Storage'da tutulur.

## 1) Supabase kurulumu
1. https://supabase.com adresinde hesap açıp yeni proje oluşturun.
2. Project Settings → API bölümünden Project URL ve anon/public key değerlerini alın.
3. Authentication → Users bölümünden yönetici kullanıcı oluşturun. E-posta: `baver.karakoc2126@gmail.com`. Güçlü parolayı yalnızca Supabase içinde belirleyin; kimseyle paylaşmayın.
4. `supabase/schema.sql` içindeki Yönetici e-postası `baver.karakoc2126@gmail.com` olarak ayarlanmıştır. SQL Editor'de dosyanın tamamını çalıştırın.

## 2) Yerel ortam değişkenleri
Bu pakette `.env.local` dosyası, paylaştığınız Supabase URL ve yayınlanabilir anahtarla önceden doldurulmuştur. Yönetici e-postası da ayarlanmıştır:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Vercel ortam değişkenlerine `NEXT_PUBLIC_ADMIN_EMAIL=baver.karakoc2126@gmail.com` değerini ekleyin. `.env.local` dosyasını GitHub'a yüklemeyin.

## 3) Çalıştırma
Node.js 20.9 veya üstü gerekir:
```bash
npm install
npm run dev
```
Tarayıcıda http://localhost:3000 adresini açın.

## 4) Vercel'de yayınlama
1. Projeyi kendi GitHub hesabınıza yükleyin.
2. https://vercel.com üzerinden GitHub ile giriş yapıp Add New → Project seçin.
3. `tarih-merkezi` deposunu içe aktarın.
4. Environment Variables alanına Supabase URL, anon key ve `NEXT_PUBLIC_ADMIN_EMAIL` değerlerini girin.
5. Deploy'a basın. Vercel ücretsiz planı uygunsa size `proje-adi.vercel.app` benzeri bir adres verir.
6. Vercel proje ayarlarında Project Name'i `tarihmerkezi` yapmayı deneyin. `tarihmerkezi.vercel.app` adresinin boşta olması gerekir; uygun değilse alternatif seçin.

## Güvenlik notları
- Veritabanı ve Storage yazma politikaları `auth.jwt()` içindeki yönetici e-postasına göre sınırlandırılır. SQL dosyasındaki `ADMIN_EMAIL_HERE` değerini değiştirmeyi unutmayın.
- `NEXT_PUBLIC_ADMIN_EMAIL` istemci tarafında görünür; bu yalnızca arayüz kontrolüdür. Asıl yazma yetkisi Supabase RLS politikalarıyla korunur.
- Supabase ücretsiz planındaki depolama ve bant genişliği limitleri geçerlidir. Büyük videolar için ücretli depolama veya harici video barındırma gerekebilir.
- Bu proje otomatik olarak internete yüklenmez; Supabase ve Vercel hesaplarının kullanıcı tarafından oluşturulması ve bağlanması gerekir.
