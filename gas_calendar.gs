/**
 * Google Apps Script (GAS) — Fire 7 ダッシュボード用 GoogleカレンダーJSON出力
 *
 * 使い方:
 * 1. https://script.google.com で新規プロジェクトを作成し、このコードを貼り付け
 * 2. 「デプロイ」→「新しいデプロイ」→ 種類:「ウェブアプリ」
 *    - 実行ユーザー: 自分
 *    - アクセスできるユーザー: 全員（※URLを知っている人のみアクセス可能）
 * 3. 発行されたURLを index.html の CONFIG.calendarGasUrl に貼り付け
 */
function doGet() {
  var now = new Date();
  var end = new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000); // 5日先まで取得
  var cal = CalendarApp.getDefaultCalendar();
  var rawEvents = cal.getEvents(now, end);

  var tz = 'Asia/Tokyo';
  var todayStr = Utilities.formatDate(now, tz, 'yyyy-MM-dd');
  var tomorrowStr = Utilities.formatDate(new Date(now.getTime() + 86400000), tz, 'yyyy-MM-dd');
  var weekdays = ['日', '月', '火', '水', '木', '金', '土'];

  var list = [];
  var markedNext = false;

  for (var i = 0; i < rawEvents.length && list.length < 10; i++) {
    var ev = rawEvents[i];
    var start = ev.getStartTime();
    var finish = ev.getEndTime();
    if (finish < now) continue;

    var dateKey = Utilities.formatDate(start, tz, 'yyyy-MM-dd');
    var dayGroup = '';
    if (dateKey === todayStr) {
      dayGroup = 'TODAY';
    } else if (dateKey === tomorrowStr) {
      dayGroup = 'TOMORROW';
    } else {
      dayGroup = Utilities.formatDate(start, tz, 'M/d') + ' (' + weekdays[start.getDay()] + ')';
    }

    var timeText = ev.isAllDayEvent()
      ? '終日'
      : Utilities.formatDate(start, tz, 'HH:mm') + ' - ' + Utilities.formatDate(finish, tz, 'HH:mm');

    var isNext = !markedNext && !ev.isAllDayEvent();
    if (isNext) markedNext = true;

    list.push({
      dayGroup: dayGroup,
      time: timeText,
      title: ev.getTitle(),
      meta: ev.getLocation() || '',
      isNext: isNext,
      badge: isNext ? 'NEXT' : ''
    });
  }

  return ContentService
    .createTextOutput(JSON.stringify({ updatedAt: now.toISOString(), events: list }))
    .setMimeType(ContentService.MimeType.JSON);
}
