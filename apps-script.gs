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
