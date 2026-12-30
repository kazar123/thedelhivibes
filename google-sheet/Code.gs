// The Delhi Vibes: website bookings -> Google Sheet.
// Pehli baar "setup" chalao, phir Deploy > New deployment > Web app.
const SHEET = 'Bookings';
const TZ = 'Asia/Kolkata';
const HEAD = ['Booking ID', 'Received', 'Name', 'Phone', 'Business', 'Type', 'Service', 'Shoot address', 'Shoot date', 'Time', 'Message', 'Status', 'Payment', 'Amount', 'Notes'];

const STATUS = ['New', 'Confirmed', 'Done', 'Cancelled'];
const PAYMENT = ['Not paid', 'Advance paid', 'Fully paid', 'Refunded'];

function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ss.setSpreadsheetTimeZone(TZ);
  const sh = ss.getSheetByName(SHEET) || ss.insertSheet(SHEET);
  if (sh.getLastRow() === 0) sh.appendRow(HEAD);
  sh.setFrozenRows(1);
  sh.getRange(1, 1, 1, HEAD.length).setFontWeight('bold').setBackground('#4A1420').setFontColor('#FAF6EC');
  const list = (col, items) => sh.getRange(2, col, sh.getMaxRows() - 1, 1)
    .setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(items, true).build());
  list(12, STATUS);
  list(13, PAYMENT);
}

// Text jo = + - @ se shuru ho use Sheet formula samajh sakti hai, isliye hamesha text ki tarah likho.
function text(v, max) {
  const s = String(v == null ? '' : v).trim().slice(0, max);
  return s ? "'" + s : '';
}

function reply(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

// Sirf Sheet ke malik ko sach milta hai. Anjaan visitor ka email Google khaali deta hai.
function isOwner() {
  const me = Session.getActiveUser().getEmail();
  return Boolean(me) && me === Session.getEffectiveUser().getEmail();
}

function doGet() {
  if (!isOwner()) return reply({ ok: true, message: 'The Delhi Vibes booking is ready.' });
  return HtmlService.createHtmlOutputFromFile('Admin').setTitle('Admin | The Delhi Vibes')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

// Admin page ke functions. Har ek khud check karta hai ki malik hi hai.
function adminList() {
  if (!isOwner()) throw new Error('Not allowed');
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET);
  const last = sh.getLastRow();
  if (last < 2) return [];
  return sh.getRange(2, 1, last - 1, HEAD.length).getDisplayValues().filter(r => r[0]).reverse();
}

function adminUpdate(id, status, payment, amount, notes) {
  if (!isOwner()) throw new Error('Not allowed');
  if (!STATUS.includes(status) || !PAYMENT.includes(payment)) throw new Error('Wrong value');
  const money = String(amount == null ? '' : amount).trim();
  if (money && !/^\d{1,8}(\.\d{1,2})?$/.test(money)) throw new Error('Amount should be a number');
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET);
    const last = sh.getLastRow();
    const i = last < 2 ? -1 : sh.getRange(2, 1, last - 1, 1).getValues().findIndex(r => r[0] === id);
    if (i < 0) throw new Error('Booking not found');
    sh.getRange(i + 2, 12, 1, 4).setValues([[status, payment, money ? Number(money) : '', text(notes, 500)]]);
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }
  return true;
}

function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (err) { return reply({ ok: false, error: 'bad-request' }); }
  if (!d || typeof d !== 'object') return reply({ ok: false, error: 'bad-request' });
  if (d.website) return reply({ ok: true, id: d.id }); // sirf bots yeh chhupa hua box bharte hain

  const phone = String(d.phone || '').replace(/[^\d+]/g, '');
  const today = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd');
  const valid = /^TDV-\d{6}-[A-Z0-9]{5}$/.test(d.id) && String(d.name || '').trim() && String(d.business || '').trim() &&
    String(d.address || '').trim() && /^\+?\d{10,13}$/.test(phone) && /^\d{4}-\d{2}-\d{2}$/.test(d.date) && d.date > today && d.agree === true;
  if (!valid) return reply({ ok: false, error: 'invalid' });

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) return reply({ ok: false, error: 'busy' });
  try {
    const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET);
    if (!sh) return reply({ ok: false, error: 'setup' });
    const last = sh.getLastRow();
    // Wahi booking dobara aaye (network retry) to doosri row mat banao.
    if (last > 1 && sh.getRange(2, 1, last - 1, 1).getValues().some(r => r[0] === d.id)) return reply({ ok: true, id: d.id });

    const cache = CacheService.getScriptCache();
    const all = Number(cache.get('all') || 0), mine = Number(cache.get(phone) || 0);
    if (all >= 40 || mine >= 4) return reply({ ok: false, error: 'limit' });

    const row = [d.id, new Date(), text(d.name, 80), text(phone, 15), text(d.business, 100), text(d.type, 40), text(d.service, 60),
      text(d.address, 250), text(d.date, 10), text(d.time, 30), text(d.message, 1000), 'New', 'Not paid', '', ''];
    sh.getRange(last + 1, 1, 1, row.length).setValues([row]);
    SpreadsheetApp.flush();
    cache.put('all', String(all + 1), 3600);
    cache.put(phone, String(mine + 1), 3600);
  } finally {
    lock.releaseLock();
  }

  try {
    const line = (k, v, m) => k + ': ' + String(v || '-').slice(0, m);
    MailApp.sendEmail(Session.getEffectiveUser().getEmail(), 'New booking request ' + d.id, [
      line('Name', d.name, 80), line('Phone', phone, 15), line('Business', d.business, 100), line('Service', d.service, 60),
      line('Address', d.address, 250), line('Date', d.date, 10), line('Time', d.time, 30), line('Message', d.message, 1000),
    ].join('\n'));
  } catch (err) { console.error(err); } // email na jaye tab bhi booking Sheet mein safe hai
  return reply({ ok: true, id: d.id });
}
