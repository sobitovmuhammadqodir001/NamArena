import type { Language } from '../state/Preferences';

type Section = { heading: string; text: string };
export const legal: Record<Language, { privacy: { title: string; date: string; sections: Section[] }; terms: { title: string; date: string; sections: Section[] } }> = {
  uz: {
    privacy: { title: 'Maxfiylik siyosati', date: 'Oxirgi yangilanish: 2026-yil 30-noyabr', sections: [
      { heading: 'Qanday ma’lumotlar olinadi?', text: 'Yordam murojaatida ism, email, mavzu va xabar; maydon arizasida nom, manzil, koordinata, narx va aloqa telefoni; bron so‘rovida maydon, sana, vaqt va telefon olinishi mumkin. Google kirishi sozlanganda hisob identifikatori, ism, email va profil rasmi olinadi. Parol va tasdiqlash kodini hech qachon yubormang.' },
      { heading: 'Nima uchun ishlatiladi?', text: 'Ma’lumotlar savolga javob berish, maydonni tekshirish, bron so‘rovini ko‘rib chiqish va hisobni boshqarish uchun ishlatiladi. Hozirgi sinov rejimida ayrim ma’lumotlar faqat qurilmangizda saqlanadi; server ulanganida tegishli so‘rovlar serverga yuboriladi.' },
      { heading: 'Bildirishnomalar va boshqa xizmatlar', text: 'Server ulanganida yordam murojaati admin panelida saqlanadi. Sozlangan bo‘lsa, xabarning nusxasi Telegram botining belgilangan chatiga va xizmat emailiga yuboriladi. Xarita va Google orqali kirish xizmatlari o‘z maxfiylik qoidalari asosida ishlaydi.' },
      { heading: 'Saqlash va huquqlaringiz', text: 'Yordam murojaatlari serverda 180 kungacha saqlanadi. Ma’lumotni ko‘rish, tuzatish yoki o‘chirish bo‘yicha sobitovmuhammadqodir001@gmail.com manziliga yozing. Server ulanmagan paytda email xati faqat pochta dasturida siz yuborganingizdan keyin jo‘natiladi.' },
    ] },
    terms: { title: 'Foydalanish shartlari', date: 'Oxirgi yangilanish: 2026-yil 30-noyabr', sections: [
      { heading: 'Xizmat haqida', text: 'NamArena Namangan viloyatidagi futbol maydonlarini ko‘rish, maydonni taklif qilish va bron so‘rovini yuborish imkonini beradi. Sinov ma’lumotlari haqiqiy taklif deb qabul qilinmaydi.' },
      { heading: 'Maydon va bron', text: 'Maydon arizasi admin tekshirgach e’lon qilinadi. Bron so‘rovi yuborilishi vaqt band qilinganini bildirmaydi; haqiqiy mavjudlik va narxni maydon egasi yoki admin tasdiqlaydi.' },
      { heading: 'Hisob va xavfsizlik', text: 'Hisobingizdan foydalanganda boshqalarning huquqlarini hurmat qiling. Parol yoki Google tasdiqlash kodini bizga yubormang. Noto‘g‘ri ma’lumot va noqonuniy foydalanish taqiqlanadi.' },
      { heading: 'To‘lov va aloqa', text: 'Ilovaning ushbu versiyasida Payme/Click to‘lovi va avtomatik bron tasdig‘i yo‘q. Savollar uchun sobitovmuhammadqodir001@gmail.com manziliga yozing.' },
    ] },
  },
  ru: {
    privacy: { title: 'Политика конфиденциальности', date: 'Обновлено: 30 ноября 2026 г.', sections: [
      { heading: 'Какие данные собираются?', text: 'Для поддержки: имя, email, тема и сообщение; для заявки на площадку: адрес, координаты, цена и телефон; для запроса брони: площадка, дата, время и телефон. При настроенном входе Google используются идентификатор, имя, email и фото профиля. Не сообщайте пароль и коды подтверждения.' },
      { heading: 'Для чего они нужны?', text: 'Для ответов на запросы, проверки площадок, рассмотрения бронирований и управления аккаунтом. В демо режиме часть данных остаётся на устройстве; после подключения сервера соответствующие запросы отправляются на него.' },
      { heading: 'Уведомления и сторонние службы', text: 'Обращения сохраняются в панели администратора. После настройки копии могут отправляться через Telegram бота в назначенный чат и на служебный email. Карты и вход Google подчиняются правилам этих служб.' },
      { heading: 'Срок и ваши права', text: 'Обращения хранятся на сервере до 180 дней. Запросить просмотр, исправление или удаление можно по адресу sobitovmuhammadqodir001@gmail.com. Без сервера письмо отправляется только после вашего подтверждения в почтовом приложении.' },
    ] },
    terms: { title: 'Условия использования', date: 'Обновлено: 30 ноября 2026 г.', sections: [
      { heading: 'О сервисе', text: 'NamArena показывает футбольные площадки Наманганской области и позволяет предложить площадку или отправить запрос брони. Демо данные не являются реальным предложением.' },
      { heading: 'Площадки и бронь', text: 'Площадка публикуется после проверки администратором. Запрос брони сам по себе не резервирует время; наличие и цену подтверждают владелец или администратор.' },
      { heading: 'Аккаунт и безопасность', text: 'Уважайте права других. Не присылайте пароль или код Google. Ложные сведения и незаконное использование запрещены.' },
      { heading: 'Оплата и связь', text: 'В этой версии нет оплаты через Payme/Click или автоматического подтверждения брони. Вопросы: sobitovmuhammadqodir001@gmail.com.' },
    ] },
  },
  en: {
    privacy: { title: 'Privacy policy', date: 'Updated: November 30, 2026', sections: [
      { heading: 'Data we collect', text: 'Support requests may include your name, email, subject and message. Venue submissions may include address, coordinates, price and phone. Booking requests include venue, date, time and phone. Once Google sign-in is configured, we may receive account ID, name, email and profile picture. Never share passwords or verification codes.' },
      { heading: 'How we use it', text: 'We use data to answer requests, review venues and bookings, and manage accounts. Some demo data stays on your device; the relevant requests go to a server once it is connected.' },
      { heading: 'Notifications and services', text: 'Support requests are stored for administrators. Once configured, copies may be sent to a designated Telegram bot chat and service email. Maps and Google sign-in are subject to those providers’ privacy policies.' },
      { heading: 'Retention and your choices', text: 'Support requests remain on the server for up to 180 days. Email sobitovmuhammadqodir001@gmail.com to request access, correction or deletion. Without a server, an email draft is sent only when you press Send in your mail app.' },
    ] },
    terms: { title: 'Terms of use', date: 'Updated: November 30, 2026', sections: [
      { heading: 'Service', text: 'NamArena helps users browse football venues in Namangan region, propose venues and request bookings. Demo content is not a real offer.' },
      { heading: 'Venues and bookings', text: 'Venue listings appear after administrator review. A booking request does not reserve a time until the venue owner or administrator confirms availability and price.' },
      { heading: 'Account and safety', text: 'Respect others’ rights. Never send us your password or Google verification code. False information and unlawful use are prohibited.' },
      { heading: 'Payment and contact', text: 'This version has no Payme/Click payment or automatic booking confirmation. Contact sobitovmuhammadqodir001@gmail.com.' },
    ] },
  },
};
