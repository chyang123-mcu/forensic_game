// 銘傳會計顧問公司｜商業偵探排行榜：Google Apps Script 後端
// 使用方式見 README「排行榜設定」。
const SHEET = 'scores';
const HEAD = ['time', 'name', 'total', 'g1', 'g2', 'g3', 'g4', 'sec', 'code'];

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const s = ss.getSheetByName(SHEET) || ss.insertSheet(SHEET);
  if (s.getLastRow() === 0) s.appendRow(HEAD);
  return s;
}

function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    sheet_().appendRow([new Date(), String(d.name || '').slice(0, 20), +d.total, +d.g1, +d.g2, +d.g3, +d.g4, +d.sec, String(d.code || '').slice(0, 40)]);
  } finally {
    lock.releaseLock();
  }
  return ContentService.createTextOutput('ok');
}

function doGet() {
  const v = sheet_().getDataRange().getValues();
  const h = v.shift();
  const rows = v.map(r => Object.fromEntries(h.map((k, i) => [k, r[i]])));
  return ContentService.createTextOutput(JSON.stringify(rows)).setMimeType(ContentService.MimeType.JSON);
}
