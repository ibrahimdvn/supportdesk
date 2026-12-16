# SupportDesk — SLA Takip ve Destek Talep Sistemi

Şirket içi kullanım ve müşteri talep yönetimi için geliştirilmiş, modern arayüze sahip, çok dilli (Türkçe / İngilizce) tam kapsamlı destek talep (ticket) yönetim uygulaması.

---

## ✨ Öne Çıkan Özellikler

### 1. Karşılama Ekranı ve Canlı Göstergeler
- **Modern Karanlık Tema:** Şeffaf (glassmorphism) kart yapıları ve akıcı arayüz animasyonlarıyla sade bir deneyim sunar.
- **Anlık SLA ve Performans Özeti:** SLA uyum oranlarını, ortalama yanıt sürelerini ve sistem durumunu giriş yapmadan önce özetler.
- **Rol Bazlı Giriş:** Çalışanlar ve yöneticiler için ayrıştırılmış giriş akışı sağlar.

### 2. Rol ve Kişi Bazlı Yetkilendirme (RBAC)
- Sistemde **Çalışan (Employee)** ve **Yönetici (Admin)** olmak üzere iki temel rol bulunur.
- Yöneticiler; talep oluşturma, tüm talepleri görüntüleme, durum/öncelik değiştirme ve talep atama izinlerini kullanıcı bazında açıp kapatabilir.
- Tüm talepleri görme yetkisi olmayan kullanıcılar yalnızca kendi açtıkları veya kendilerine atanan talepleri görüntüler.
- Kullanıcı silindiğinde ilgili kullanıcının açtığı talepler ve yorumlar kalıcı olarak kaldırılır; diğer taleplerdeki atamaları temizlenir.

### 3. Tam Çift Dilli Arayüz (TR / EN)
- Karşılama ekranı, giriş sayfaları ve yönetim panelleri dahil tüm arayüzde anlık **Türkçe / İngilizce** dil değişimi yapılabilir.
- Durumlar, öncelik seviyeleri, kategoriler ve uyarı mesajları seçilen dile otomatik olarak uyum sağlar.

### 4. Etkileşimli Talep ve Yorum Yönetimi
- **Süreç Geçmişi:** Talep detay sayfasında adım adım işlem geçmişi ve yorum akışı takip edilebilir.
- **Yönetici Denetimi:** Yöneticiler gereksiz yorumları onay penceresi üzerinden silebilir; yetkisiz kullanıcıların durum ve öncelik değiştirmesi engellenir.

---

## 🛠️ Kullanılan Teknolojiler

**Frontend**
- React 18 & TypeScript (Vite)
- Tailwind CSS
- Zustand (Durum ve dil yönetimi)
- Axios & Lucide Icons

**Backend**
- ASP.NET Core Web API (.NET 10.0)
- Entity Framework Core & SQLite
- JWT Authentication & BCrypt şifreleme
- Docker & Docker Compose desteği

---
