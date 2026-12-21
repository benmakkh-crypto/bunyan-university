/**
 * جامعة بنيان العالمية — رابط البيانات المباشر للوحة «استبانة التعرّف على الطلبة»
 * يُرسل الردود بدون أرقام الجوال، والبريد الإلكتروني مُشفّر (يُستخدم فقط لاكتشاف الردود المكررة).
 * التركيب: من جدول الردود ← الإضافات (Extensions) ← Apps Script ← الصق هذا الكود ← نشر (Deploy) ← تطبيق ويب
 *          «التنفيذ باسم: أنا» و«من يمكنه الوصول: أي شخص» ← انسخ رابط تطبيق الويب وضعه في config.json
 */
function doGet() {
  var sh = SpreadsheetApp.getActive().getSheetByName('ردود النموذج 1');
  var v = sh.getDataRange().getDisplayValues().slice(1).filter(function (r) { return r[0]; });
  var hash = function (s) {
    var d = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(s).trim().toLowerCase(), Utilities.Charset.UTF_8);
    return d.slice(0, 6).map(function (b) { return ('0' + ((b + 256) % 256).toString(16)).slice(-2); }).join('');
  };
  var rows = v.map(function (r) {
    var map = String(r[10] || '').trim();
    return [r[0], r[1], r[2], r[3], '', hash(r[5] || r[1]), r[6], r[7], r[8], r[9],
            map ? (map.indexOf('http') === 0 ? 'http' : 'bad') : ''];
  });
  return ContentService.createTextOutput(JSON.stringify({ updated: new Date().toISOString(), rows: rows }))
    .setMimeType(ContentService.MimeType.JSON);
}

/** التسجيل من صفحة «تسجيل الطلبة» — يضيف صفاً جديداً في جدول الردود بنفس ترتيب أعمدة النموذج */
function doPost(e) {
  var out = function (o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); };
  try {
    var d = JSON.parse(e.postData.contents || '{}');
    var clean = function (s, n) { return String(s || '').replace(/[\u0000-\u001f]/g, ' ').replace(/^[=+\-@]+/, '').trim().slice(0, n || 150); };
    var row = [new Date(), clean(d.name, 80), clean(d.nat, 40), clean(d.g, 10), "'" + clean(d.phone, 25).replace(/^'/, ''),
               clean(d.email, 80).toLowerCase(), clean(d.city, 160), clean(d.spec, 40), clean(d.level, 30), clean(d.inst, 150), clean(d.map, 300)];
    if (!row[1] || !row[5] || !row[7] || !row[8]) return out({ ok: false, error: 'missing' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(row[5])) return out({ ok: false, error: 'email' });
    var lock = LockService.getScriptLock(); lock.waitLock(20000);
    try { SpreadsheetApp.getActive().getSheetByName('ردود النموذج 1').appendRow(row); } finally { lock.releaseLock(); }
    return out({ ok: true });
  } catch (err) {
    return out({ ok: false, error: String(err) });
  }
}
