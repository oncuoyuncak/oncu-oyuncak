# Öncü Oyuncak Yönetim Paneli — ilk sürüm

Bu dal, mevcut ana sayfayı veya ürünleri değiştirmez. Yönetim paneli `admin/` altında hazırlanmıştır.

## Üretime geçmeden önce

1. Yeni bir Supabase projesi oluşturun (mevcut sistemlerden ayrı olmalı). Plan ve ücret kullanıcı tarafından onaylanmalıdır.
2. `backend/admin-schema.sql` dosyasını bir kez uygulayın. Bu şema sadece yetkili yöneticiye ürün yazma ve fotoğraf yükleme izni verir.
3. Authentication ayarlarında açık kayıt özelliğini kapatın; mağaza sahibinin hesabını Auth üzerinden güvenli biçimde oluşturun, e-posta adresini doğrulayın ve güçlü şifreyi yalnızca kendisi belirlesin.
4. Auth kullanıcısının UUID'sini doğrulayın; sadece bu kullanıcıyı `public.store_admins` tablosuna ekleyin.
5. `admin/app.js` içindeki CONFIG alanına proje URL'sini ve **public publishable key** değerini ekleyin. Gizli anahtar, service-role key veya yönetici şifresi hiçbir zaman GitHub'da saklanmamalı.
6. Yetkisiz bir hesapla ürün ekleme, güncelleme ve depolama yazma işlemlerinin engellendiğini test edin. Yetkili hesapla giriş, ekleme, fotoğraf yükleme, düzenleme, arşiv ve negatif testleri gerçekleştirin. Fotoğraf dosyaları kamuya açık ürün görselleri içindir; özel kişisel belge yüklemeyin.
7. Mevcut katalog verisini ayrı yedekleyin, ürünleri uyumlu olarak taşıyın ve mağaza vitrinini veritabanına bağlayın. Eski kataloğu silmeyin. Doğrulama sonrası ana dala birleştirin.

## Durum

Panel arayüzü, ürün CRUD (silmek yerine arşivleme), çoklu fotoğraf yükleme, fiyat, indirim, kategori ve stok alanları kodlandı. Backend ve canlı mağaza bağlantısı henüz oluşturulmadı. Sipariş, ödeme, satış istatistikleri ve ayrı kategori tablosu sonraki aşamalardır. Paneldeki "Yayına hazır" durumu mağazada görünürlük garantisi değildir.

Oturum tarayıcıda kalıcı saklanmaz; yenilemede tekrar giriş gerekir. Ürün fotoğrafları yayın için tasarlanmış herkese açık bir depoda tutulur.
