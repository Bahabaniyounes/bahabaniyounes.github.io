/**
 * Lead inbox for bahabaniyounes.github.io
 *
 * Receives a copy of every contact / quote form submission (sent by
 * assets/js/integrations.js when BB_CONFIG.leads is set), then:
 *   1. appends it as a row in the "Leads" sheet of this spreadsheet,
 *   2. emails you a notification with one-tap WhatsApp and email reply links,
 *   3. optionally sends the visitor a short acknowledgement in their language.
 *
 * Abuse limits: honeypot field, at most MAX_PER_WINDOW leads per 6 hours,
 * and at most one auto-reply per address per 6 hours.
 * Setup steps: .github/leads/README.md
 */
const SHEET_NAME = 'Leads';
const AUTO_REPLY = true;          // set to false to stop acknowledgements to visitors
const MAX_PER_WINDOW = 40;        // leads accepted per 6-hour window
const SENDER_NAME = 'Baha Aldeen Bani Younes';
const WHATSAPP = '966562495853';  // your number, used in the visitor's reply

const COLUMNS = ['received_at', 'lead_type', 'language', 'name', 'email', 'phone', 'organisation',
  'topic', 'project_type', 'study_area', 'scale', 'available_data', 'deliverables', 'timeline',
  'budget', 'message', 'page', 'landing_page', 'referrer', 'utm_source', 'utm_medium', 'utm_campaign', 'status'];

function doPost(e) {
  const p = (e && e.parameter) || {};
  if (p._gotcha) return done_();
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return done_();
  try {
    const cache = CacheService.getScriptCache();
    const n = Number(cache.get('lead_count') || 0);
    if (n >= MAX_PER_WINDOW) return done_();
    cache.put('lead_count', String(n + 1), 21600);

    const row = COLUMNS.map(function (c) {
      if (c === 'received_at') return new Date();
      if (c === 'status') return 'new';
      return clean_(p[c]);
    });
    sheet_().appendRow(row);
    notifyOwner_(p);

    const email = clean_(p.email);
    if (AUTO_REPLY && validEmail_(email) && !cache.get('replied:' + email.toLowerCase())) {
      cache.put('replied:' + email.toLowerCase(), '1', 21600);
      replyToVisitor_(p, email);
    }
  } finally {
    lock.releaseLock();
  }
  return done_();
}

function doGet() {
  return ContentService.createTextOutput('Lead inbox is running.');
}

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(COLUMNS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, COLUMNS.length).setFontWeight('bold');
  }
  return sh;
}

function notifyOwner_(p) {
  const owner = Session.getEffectiveUser().getEmail();
  const name = clean_(p.name) || 'Visitor';
  const kind = p.lead_type === 'quote' ? 'Quote request' : 'Contact message';
  const phone = String(p.phone || '').replace(/[^\d]/g, '');
  const lines = COLUMNS.filter(function (c) { return c !== 'received_at' && c !== 'status' && p[c]; })
    .map(function (c) { return '<tr><td style="padding:4px 10px;color:#666">' + c + '</td><td style="padding:4px 10px">' + esc_(clean_(p[c])) + '</td></tr>'; })
    .join('');
  const actions = [];
  if (phone.length >= 8) actions.push('<a href="https://wa.me/' + phone + '">WhatsApp ' + esc_(name) + '</a>');
  if (validEmail_(clean_(p.email))) actions.push('<a href="mailto:' + esc_(clean_(p.email)) + '">Reply by email</a>');
  actions.push('<a href="' + SpreadsheetApp.getActiveSpreadsheet().getUrl() + '">Open the Leads sheet</a>');
  MailApp.sendEmail({
    to: owner,
    subject: kind + ' — ' + name,
    htmlBody: '<p>' + actions.join(' · ') + '</p><table>' + lines + '</table>',
    replyTo: validEmail_(clean_(p.email)) ? clean_(p.email) : owner,
    name: 'Website leads'
  });
}

function replyToVisitor_(p, email) {
  const first = (clean_(p.name).split(/\s+/)[0] || '').slice(0, 40);
  const en = p.language === 'en';
  const subject = en ? 'Thanks — I received your message' : 'شكرًا لتواصلك — وصلت رسالتك';
  const body = en
    ? 'Hello ' + (first || 'there') + ',\n\nThank you for reaching out. I have received your ' +
      (p.lead_type === 'quote' ? 'project details' : 'message') + ' and will reply within one to two working days.\n\n' +
      'For anything urgent you can message me on WhatsApp: https://wa.me/' + WHATSAPP + '\n\n' +
      'Best regards,\nEng. Baha Aldeen Bani Younes\nhttps://bahabaniyounes.github.io/en/'
    : 'مرحبًا ' + (first || '') + '،\n\nشكرًا لتواصلك. وصلتني ' + (p.lead_type === 'quote' ? 'تفاصيل مشروعك' : 'رسالتك') +
      ' وسأرد عليك خلال يوم إلى يومي عمل.\n\nللأمور العاجلة يمكنك مراسلتي على واتساب: https://wa.me/' + WHATSAPP + '\n\n' +
      'مع التحية،\nم. بهاء الدين بني يونس\nhttps://bahabaniyounes.github.io/';
  MailApp.sendEmail({ to: email, subject: subject, body: body, name: SENDER_NAME });
}

function clean_(v) {
  return String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 2000);
}
function validEmail_(v) {
  return /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/.test(v || '');
}
function esc_(s) {
  return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
}
function done_() {
  return ContentService.createTextOutput('ok');
}
