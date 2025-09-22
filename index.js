import fetch from "node-fetch";
import nodemailer from "nodemailer";
import schedule from "node-schedule";
import dotenv from "dotenv";

dotenv.config();

const {
  TELEGRAM_TOKEN,
  TELEGRAM_CHAT_ID,
  OPENWEATHER_API_KEY,
  EMAIL_ADDRESS,
  EMAIL_PASSWORD,
  TO_EMAIL,
  CITY,
} = process.env;

// Telegram Mesaj Gönderme
async function sendTelegramMessage(message) {
  const url = `https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage`;
  await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: TELEGRAM_CHAT_ID, text: message }),
  });
}

// Mail Gönderme
async function sendEmail(subject, body) {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: EMAIL_ADDRESS,
      pass: EMAIL_PASSWORD,
    },
  });

  await transporter.sendMail({
    from: EMAIL_ADDRESS,
    to: TO_EMAIL,
    subject,
    text: body,
  });
}

// Günlük Rapor
async function dailyReport() {
  // Hava Durumu
  const res = await fetch(
    `https://api.openweathermap.org/data/2.5/weather?q=${CITY}&appid=${OPENWEATHER_API_KEY}&units=metric&lang=tr`
  );
  const data = await res.json();
  const desc = data.weather[0].description;
  const temp = data.main.temp;

  // Yapılacaklar Listesi (şimdilik manuel)
  const todos = ["Toplantı 10:00", "Müşteri raporu hazırla", "Spor 18:00"];

  const message = `📅 ${new Date().toLocaleDateString("tr-TR")}
🌤 Hava: ${desc}, ${temp}°C
✅ Yapılacaklar:\n${todos.map((t) => "- " + t).join("\n")}`;

  await sendTelegramMessage(message);
  await sendEmail("Günlük Rapor", message);

  console.log("Rapor gönderildi!");
}

// Zamanlayıcı: her gün 09:00'da çalıştır
schedule.scheduleJob("0 9 * * *", dailyReport);

console.log("Bot çalışıyor ve 09:00'da rapor gönderecek...");
