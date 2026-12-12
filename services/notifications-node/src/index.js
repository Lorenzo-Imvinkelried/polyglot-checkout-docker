require('dotenv').config();

const express = require('express');
const { sendNotificationEmail } = require('./mailer');

const app = express();
const PORT = Number(process.env.PORT || 8003);

app.use(express.json());

app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.post('/notify', async (req, res) => {
  const payload = req.body || {};
  const recipient = typeof payload.to === 'string' ? payload.to.trim() : '';

  if (!recipient) {
    return res.status(400).json({
      error: 'El campo "to" (email de destino) es obligatorio',
    });
  }

  try {
    const result = await sendNotificationEmail({
      ...payload,
      to: recipient,
    });

    return res.status(201).json({
      status: 'sent',
      message_id: result.messageId,
      to: result.to,
      subject: result.subject,
    });
  } catch (err) {
    if (err.code === 'SMTP_NOT_CONFIGURED') {
      return res.status(503).json({
        error: err.message,
      });
    }

    console.error('[notifications-node] Error SMTP:', err.message);
    return res.status(502).json({
      error: 'No se pudo enviar el correo electrónico mediante SMTP',
      details: err.message,
    });
  }
});

app.use((err, _req, res, next) => {
  if (err instanceof SyntaxError && 'body' in err) {
    return res.status(400).json({ error: 'El cuerpo de la petición debe ser JSON válido' });
  }

  return next(err);
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`[notifications-node] Escuchando en http://0.0.0.0:${PORT}`);
});
