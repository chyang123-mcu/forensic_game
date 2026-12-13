/** @OnlyCurrentDoc */
// 銘傳會計顧問公司｜營隊小遊戲排行榜：Google Apps Script 後端（商業偵探＋開店挑戰共用）
// ⚠️ 貼上後，請把下一行的 PIN 改成只有講師知道的密碼（4 碼以上）。
const PIN = '請改成講師密碼';
const HEAD = ['time', 'name', 'total', 'sec', 'code'];
// 其他小遊戲各用一個工作表；商業偵探維持使用第一個工作表。
const GAMES = { shop: '開店挑戰' };

function game_(g) {
  return Object.prototype.hasOwnProperty.call(GAMES, g) ? g : '';
}

function sheet_(game) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let s;
  if (game) s = ss.getSheetByName(GAMES[game]) || ss.insertSheet(GAMES[game], ss.getSheets().length);
  else s = ss.getSheets()[0];
  if (s.getLastRow() === 0) s.appendRow(HEAD);
  return s;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function newSession_(pin, game) {
  if (PIN === '請改成講師密碼' || String(pin) !== PIN) return json_({ ok: false, error: 'pin' });
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const s = sheet_(game);
  const n = s.getLastRow() - 1;
  const prefix = (game ? GAMES[game] + ' ' : '') + '第';
  const done = ss.getSheets().filter(x => x.getName().indexOf(prefix) === 0).length + 1;
  const stamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'MM/dd HH:mm');
  const name = prefix + done + '場 ' + stamp;
  s.copyTo(ss).setName(name);
  if (n > 0) s.deleteRows(2, n);
  return json_({ ok: true, archived: name, count: Math.max(0, n) });
}

function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  const game = game_(d.game);
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    if (d.action === 'newSession') return newSession_(d.pin, game);
    sheet_(game).appendRow([new Date(), String(d.name || '').slice(0, 20), +d.total, +d.sec, String(d.code || '').slice(0, 40)]);
  } finally {
    lock.releaseLock();
  }
  return ContentService.createTextOutput('ok');
}

function doGet(e) {
  const game = game_(e && e.parameter && e.parameter.game);
  const v = sheet_(game).getDataRange().getValues();
  const h = v.shift();
  const rows = v.filter(r => r[1] !== '').map(r => Object.fromEntries(h.map((k, i) => [k, r[i]])));
  // 商業偵探沿用舊格式（陣列）；其他遊戲回傳 {v:2, rows}，讓排行榜知道後端已更新。
  return json_(game ? { v: 2, game: game, rows: rows } : rows);
}
