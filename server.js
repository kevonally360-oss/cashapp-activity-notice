const express = require('express');
const { Resend } = require('resend');
const path = require('path');
const app = express();
app.use(express.json({ limit: '30kb' }));
app.use(express.static(path.join(__dirname, 'public')));

const PORT = process.env.PORT || 3000;
const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;
const from = process.env.EMAIL_FROM || 'Activity Notice <onboarding@resend.dev>';
const serviceName = process.env.SERVICE_NAME || 'Independent Activity Notice';

function clean(v, max = 300) {
  return String(v || '').trim().slice(0, max);
}
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
app.post('/api/send', async (req, res) => {
  const recipientName = clean(req.body.recipientName, 100);
  const recipientEmail = clean(req.body.recipientEmail, 254);
  const amount = clean(req.body.amount, 30);
  const reference = clean(req.body.reference, 100);
  const note = clean(req.body.note, 500);
  if (!recipientName || !/^\S+@\S+\.\S+$/.test(recipientEmail) || !/^\d+(\.\d{1,2})?$/.test(amount) || Number(amount) <= 0) {
    return res.status(400).json({ error: 'Enter a recipient name, valid email, and positive amount.' });
  }
  if (!resend) return res.status(503).json({ error: 'Email is not configured yet. Add RESEND_API_KEY and EMAIL_FROM in your hosting environment.' });
  const safeName = escapeHtml(recipientName);
  const safeAmount = escapeHtml(amount);
  const safeRef = escapeHtml(reference || 'Not provided');
  const safeNote = escapeHtml(note || 'No additional note.');
  const html = `<!doctype html><html><body style="margin:0;background:#f4f6f5;font-family:Arial,sans-serif;color:#17211b"><div style="max-width:560px;margin:24px auto;background:#fff;border:1px solid #dce4df;border-radius:16px;overflow:hidden"><div style="background:#0b2116;color:#fff;padding:24px"><div style="font-size:12px;letter-spacing:1px;text-transform:uppercase;color:#a8d8ba">Independent notice</div><h1 style="margin:10px 0 0;font-size:24px">Payment activity notice</h1></div><div style="padding:24px"><p>Hello ${safeName},</p><p>Someone has sent you a payment activity notice mentioning Cash App. The details below were entered by the sender and have <strong>not been verified by this service</strong>.</p><div style="background:#f2f7f3;border-radius:12px;padding:18px;margin:20px 0"><div style="font-size:13px;color:#58675d">Amount stated by sender</div><div style="font-size:32px;font-weight:700;margin:8px 0">$${safeAmount} USD</div><div style="font-size:13px;color:#58675d">Reference supplied: ${safeRef}</div><p style="margin-bottom:0">${safeNote}</p></div><p><strong>This email is not a Cash App receipt, payment confirmation, or message from Cash App.</strong> Open Cash App directly and check your account activity to confirm whether any money was received.</p><p style="font-size:12px;color:#65736a;border-top:1px solid #e6ece8;padding-top:16px">Sent by ${escapeHtml(serviceName)}. This independent service is not affiliated with Cash App.</p></div></div></body></html>`;
  const text = `Hello ${recipientName},\n\nSomeone sent you a payment activity notice mentioning Cash App. These details were entered by the sender and have not been verified by this service.\n\nAmount stated: $${amount} USD\nReference supplied: ${reference || 'Not provided'}\nNote: ${note || 'No additional note.'}\n\nThis email is not a Cash App receipt, payment confirmation, or message from Cash App. Open Cash App directly and check your account activity to confirm whether any money was received.\n\nSent by ${serviceName}, an independent service not affiliated with Cash App.`;
  try {
    const result = await resend.emails.send({ from, to: [recipientEmail], subject: 'Payment activity notice — please verify in Cash App', html, text });
    if (result.error) return res.status(502).json({ error: result.error.message || 'Email provider could not send the email.' });
    res.json({ ok: true, message: 'Activity notice sent. It clearly states that payment details are unverified.' });
  } catch (e) {
    res.status(502).json({ error: e.message || 'Email send failed.' });
  }
});
app.get('/health', (_req, res) => res.json({ ok: true }));
app.listen(PORT, () => console.log(`Independent activity notice running on ${PORT}`));
