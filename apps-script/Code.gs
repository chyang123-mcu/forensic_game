// 銘傳會計顧問公司｜商業偵探排行榜：Google Apps Script 後端
// 貼到成績表的「擴充功能 → Apps Script」，部署為網頁應用程式（執行身分：我；存取權：所有人）。
const HEAD = ['time', 'name', 'total', 'sec', 'code'];

function sheet_() {
  const s = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  if (s.getLastRow() === 0) s.appendRow(HEAD);
  return s;
}

function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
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
  return ContentService.createTextOutput(JSON.stringify(rows)).setMimeType(ContentService.MimeType.JSON);
}
