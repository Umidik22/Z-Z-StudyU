require('dotenv').config();
const express = require('express');
const path = require('path');

const app = express();
app.use(express.json({ limit: '20kb' }));
app.use(express.static(__dirname));

app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'Z&Z STUDIO' }));

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const CHAT_ID = process.env.TELEGRAM_CHAT_ID;

app.post('/api/booking', async (req, res) => {
  if (!BOT_TOKEN || !CHAT_ID) {
    return res.status(503).json({ error: 'Telegram is not configured on the server.' });
  }

  const { service, master, date, time, name, phone, comment = '' } = req.body || {};
  if (![service, master, date, time, name, phone].every(v => typeof v === 'string' && v.trim())) {
    return res.status(400).json({ error: 'Please complete all required fields.' });
  }

  const message = [
    '✨ Новая заявка — Z&Z STUDIO',
    '',
    `Услуга: ${service}`,
    `Мастер: ${master}`,
    `Дата: ${date}`,
    `Время: ${time}`,
    `Имя: ${name}`,
    `Телефон: ${phone}`,
    `Комментарий: ${comment.trim() || '—'}`
  ].join('\n');

  try {
    const telegramResponse = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: CHAT_ID, text: message })
    });
    const telegramResult = await telegramResponse.json();
    if (!telegramResponse.ok || !telegramResult.ok) {
      console.error('Telegram API error:', telegramResult);
      return res.status(502).json({ error: 'Telegram delivery failed.' });
    }
    return res.json({ ok: true });
  } catch (error) {
    console.error('Booking delivery error:', error);
    return res.status(502).json({ error: 'Could not reach Telegram.' });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Z&Z STUDIO server running on port ${port}`));
