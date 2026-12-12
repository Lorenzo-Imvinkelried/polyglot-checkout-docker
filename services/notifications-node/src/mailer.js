const nodemailer = require('nodemailer');

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function createTransporter() {
  const host = (process.env.SMTP_HOST || '').trim();
  if (!host) {
    return null;
  }

  const port = Number(process.env.SMTP_PORT || 1025);
  const secure = String(process.env.SMTP_SECURE || 'false').toLowerCase() === 'true';
  const user = (process.env.SMTP_USER || '').trim();
  const pass = process.env.SMTP_PASS || '';

  const transportConfig = {
    host,
    port,
    secure,
  };

  if (user) {
    transportConfig.auth = { user, pass };
  }

  return nodemailer.createTransport(transportConfig);
}

function buildEmailContent(payload) {
  const orderId = payload.order_id || 'N/A';
  const paymentId = payload.payment_id || 'N/A';
  const productName = payload.product_name || 'Compra online';
  const quantity = payload.quantity ?? 1;
  const amount = payload.amount !== undefined && payload.amount !== null ? `${payload.amount} ${payload.currency || 'USD'}` : 'N/A';
  const trackingCode = payload.tracking_code || 'Pendiente de asignación';
  const customMessage = payload.message ? `${payload.message}\n\n` : '';

  const text = [
    '¡Gracias por tu compra!',
    '',
    `${customMessage}Resumen de tu pedido:`,
    `- Pedido: ${orderId}`,
    `- ID de pago: ${paymentId}`,
    `- Producto: ${productName} (x${quantity})`,
    `- Total abonado: ${amount}`,
    `- Código de seguimiento: ${trackingCode}`,
  ].join('\n');

  const html = `
    <div style="font-family: Arial, sans-serif; color: #1f2937; max-width: 560px; margin: 0 auto;">
      <h2 style="color: #111827;">¡Gracias por tu compra!</h2>
      ${payload.message ? `<p>${escapeHtml(payload.message)}</p>` : ''}
      <p>Confirmamos que tu pago fue aprobado. Estos son los detalles de tu pedido:</p>
      <table style="width: 100%; border-collapse: collapse; margin-top: 12px;">
        <tr><td style="padding: 6px 0; color: #6b7280;">Pedido</td><td style="padding: 6px 0; font-weight: bold;">${escapeHtml(orderId)}</td></tr>
        <tr><td style="padding: 6px 0; color: #6b7280;">ID de pago</td><td style="padding: 6px 0;">${escapeHtml(paymentId)}</td></tr>
        <tr><td style="padding: 6px 0; color: #6b7280;">Producto</td><td style="padding: 6px 0;">${escapeHtml(productName)} (x${escapeHtml(quantity)})</td></tr>
        <tr><td style="padding: 6px 0; color: #6b7280;">Total</td><td style="padding: 6px 0; font-weight: bold;">${escapeHtml(amount)}</td></tr>
        <tr><td style="padding: 6px 0; color: #6b7280;">Seguimiento</td><td style="padding: 6px 0; font-family: monospace;">${escapeHtml(trackingCode)}</td></tr>
      </table>
    </div>
  `.trim();

  return { text, html };
}

async function sendNotificationEmail(payload) {
  const transporter = createTransporter();
  if (!transporter) {
    const error = new Error('La variable de entorno SMTP_HOST no está configurada');
    error.code = 'SMTP_NOT_CONFIGURED';
    throw error;
  }

  const from = (process.env.MAIL_FROM || 'no-reply@tienda-polyglot.local').trim();
  const subject = (payload.subject || `Confirmación de compra ${payload.order_id || ''}`).trim();
  const { text, html } = buildEmailContent(payload);

  const info = await transporter.sendMail({
    from,
    to: payload.to,
    subject,
    text,
    html,
  });

  return {
    messageId: info.messageId,
    subject,
    to: payload.to,
  };
}

module.exports = {
  sendNotificationEmail,
};
