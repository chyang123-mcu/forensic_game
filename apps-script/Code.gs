/** @OnlyCurrentDoc */
// 銘傳會計顧問公司｜商業偵探排行榜：Google Apps Script 後端
// ⚠️ 貼上後，請把下一行的 PIN 改成只有講師知道的密碼（4 碼以上）。
const PIN = '請改成講師密碼';
const HEAD = ['time', 'name', 'total', 'sec', 'code'];

function sheet_() {
  const s = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  if (s.getLastRow() === 0) s.appendRow(HEAD);
  return s;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function newSession_(pin) {
  if (PIN === '請改成講師密碼' || String(pin) !== PIN) return json_({ ok: false, error: 'pin' });
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const s = sheet_();
  const n = s.getLastRow() - 1;
  const done = ss.getSheets().filter(x => x.getName().indexOf('第') === 0).length + 1;
  const stamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'MM/dd HH:mm');
  const name = '第' + done + '場 ' + stamp;
  s.copyTo(ss).setName(name);
  if (n > 0) s.deleteRows(2, n);
  return json_({ ok: true, archived: name, count: Math.max(0, n) });
}

function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    if (d.action === 'newSession') return newSession_(d.pin);
    sheet_().appendRow([new Date(), String(d.name || '').slice(0, 20), +d.total, +d.sec, String(d.code || '').slice(0, 40)]);
  } finally {
    lock.releaseLock();
  }
  return ContentService.createTextOutput('ok');
}

function doGet() {
  const v = sheet_().getDataRange().getValues();
  const h = v.shift();
  const rows = v.filter(r => r[1] !== '').map(r => Object.fromEntries(h.map((k, i) => [k, r[i]])));
  return json_(rows);
}
