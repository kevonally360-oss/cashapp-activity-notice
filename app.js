const form = document.getElementById('noticeForm');
const panel = document.getElementById('previewPanel');
const preview = document.getElementById('previewContent');
const sendButton = document.getElementById('sendButton');
const result = document.getElementById('sendResult');
let data = null;
const val = id => document.getElementById(id).value.trim();
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
form.addEventListener('submit', e => {
  e.preventDefault();
  data = {recipientName:val('recipientName'),recipientEmail:val('recipientEmail'),amount:val('amount'),reference:val('reference'),note:val('note')};
  if (!form.reportValidity()) return;
  preview.innerHTML = `<h3>Payment activity notice</h3><p>Hello ${esc(data.recipientName)},</p><p>Someone sent you an independent payment activity notice mentioning Cash App. The details below were provided by the sender and have not been verified.</p><div class="amount">$${esc(Number(data.amount).toFixed(2))} USD</div><p><strong>Reference supplied:</strong> ${esc(data.reference || 'Not provided')}</p><p>${esc(data.note || 'No additional note.')}</p><div class="warning"><strong>This is not a Cash App receipt or payment confirmation.</strong> Open Cash App directly and check your account activity to confirm whether money was received.</div><p class="small">Sent by an independent notification service not affiliated with Cash App.</p>`;
  panel.hidden = false;
  result.textContent = '';
  panel.scrollIntoView({behavior:'smooth',block:'start'});
});
sendButton.addEventListener('click', async () => {
  if (!data) return;
  sendButton.disabled = true;
  sendButton.textContent = 'Sending…';
  result.textContent = '';
  try {
    const response = await fetch('/api/send',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
    const body = await response.json();
    if (!response.ok) throw new Error(body.error || 'Could not send email.');
    result.textContent = body.message || 'Notice sent.';
  } catch (err) {
    result.textContent = err.message || 'Email service is not configured.';
  } finally {
    sendButton.disabled = false;
    sendButton.textContent = 'Send Activity Notice';
  }
});
