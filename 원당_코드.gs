// ══════════════════════════════════════════════════════════════════
//  🔴 이 파일은 「원당 발주 GAS」 것입니다
//
//     배포 주소     AKfycbzy3T6…
//     구분하는 법   왼쪽 함수 목록에  handleFoodOrder · 중복인가_  가 보이면 맞습니다
//     ⚠️ 헷갈리기 쉬운 곳   백석 발주 GAS (AKfycbw97e3t…) · 죽은 옛 원당 발주 (AKfycbwhrUXW_…)
//
//  ⚠️ 2026-09-29 — 발주 코드를 마감체크리스트 GAS 에 붙여넣어
//     마감체크리스트가 통째로 멈춘 일이 있었습니다.
//     편집기 안에서는 두 프로젝트 모두 파일 이름이 Code.gs 라 구분이 안 됩니다.
//     ⚠️ 붙여넣기 전에 왼쪽 함수 목록부터 확인하십시오.
// ══════════════════════════════════════════════════════════════════

/**
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║  [장수한우 원당점] 발주 GAS                                       ║
 * ╚══════════════════════════════════════════════════════════════════╝
 *
 * 2026-09-04 — 백석_코드.gs 를 복제해 만들었습니다.
 *
 * 🔑 SOLAPI_API_KEY / SOLAPI_API_SECRET 는 일부러 비워두었습니다.
 *    이 파일은 깃허브에 올라갈 수 있으므로 실제 키를 절대 적지 마세요.
 *    실제 값은 Apps Script 편집기의 「프로젝트 설정 > 스크립트 속성」에만 둡니다.
 *
 * ── 백석과 다른 점 (이 셋뿐입니다) ──────────────────────────
 *   ① BRANCH 가 '원당점'
 *        시트 기록·문자 제목이 전부 이 상수를 씁니다.
 *   ② 식자재 업체가 셋뿐 — 콩나물 · 주류 · 음료수
 *        나머지는 영수증분석기로 넣습니다.
 *   ③ 화요일 지연 발송이 없음
 *        원당은 연중무휴라 미룰 이유가 없습니다.
 *        (백석은 화요일 휴무 → 월·화 발주를 화요일 20:30 으로 미룸)
 *
 * ⚠️ 백석과 두 벌로 나뉘어 있습니다.
 *    한쪽 버그를 고치면 **다른 쪽도 같이 고쳐야 합니다.**
 *    합치지 않은 이유는 백석 발주가 매일 돌아가는 실전 시스템이라
 *    건드리다 멈추면 그날 장사에 지장이 생기기 때문입니다.
 *
 * ✅ 2026-09-09 — 발신번호 인증 완료. SENDER_NUMBER 를 끝6995 로 바꿨습니다.
 *    이제 업체 폰에 「백석」이 아니라 원당 번호로 뜹니다.
 *
 * ⚠️ 아직 백석 번호(끝6995)로 남아 있는 것들이 있습니다.
 *       VENDOR_NUMBER          고기 발주를 받는 업체
 *       WONDANG_ADMIN          「발주 넣으세요」 알림을 받는 사람
 *       FOOD.PHONES 여러 곳     미락·콩나물·주류·음료수 등
 *    이건 「받는 쪽」 번호라 사장님 번호로 바꾸면 안 됩니다.
 *    실제 업체 번호를 확인해서 하나씩 채워야 합니다.
 */

// ⚠️ 발주·입고 알림 스위치 (2026-09-09)
//    사장님 지시로 껐습니다. 「발주 넣으세요」 알림톡을 아무도 안 받아도 된다고 하셨습니다.
//    다시 켜려면 true 로 바꾸고 CONFIG.WONDANG_ADMIN 에 번호를 넣으세요.
//    ⚠️ 알림을 꺼도 발주·입고 자체는 그대로 돕니다. 알림톡만 안 갑니다.
var REMINDER_ON = false;

// 이 파일이 어느 지점 것인지 — 여기 한 곳만 봅니다
var BRANCH = '원당점';

// ============================================================
//  장수한우곱창 백석점 — Google Apps Script
//  파일명: 백석_코드.gs  |  v2.2
//
//  ⚠️ 이것은 백업본입니다. 실제 동작하는 코드는 Apps Script 편집기 안에 있습니다.
//     script.google.com → 「고기주문_백석」 프로젝트
//     여기를 고쳐도 실제 동작은 바뀌지 않습니다. 편집기에 붙여넣어야 적용됩니다.
//
//  🔑 SOLAPI_API_KEY / SOLAPI_API_SECRET 는 일부러 비워두었습니다.
//     이 파일은 깃허브에 올라갈 수 있으므로 실제 키를 절대 적지 마세요.
//     실제 값은 Apps Script 편집기 안에만 존재합니다.
//
//  [v2.2 변경사항] (2026-08-22)
//    ⚠️ 2026-08-18 사고 — 월요일 장사 마감이 늦어져 화요일 00:35 에 발주를 넣었더니
//       그 자리에서 업체로 문자가 나가버렸다. 화요일 저녁에 나갔어야 했다.
//
//    - 「영업일」 개념 추가. 새벽 8시 이전은 전날 영업분으로 본다.
//      가게가 자정을 넘겨 영업하는데 코드는 자정에 날을 바꿔서 생긴 틈이었다.
//      화면(food.html)도 날짜만 영업일로 보고 시각은 실제 시계를 써서 같은 문제가 있었다.
//    - 식자재 지연 여부를 서버가 직접 판단. 화면이 보내는 값은 참고만 한다.
//      (브라우저에 옛 화면이 캐시돼 있으면 틀린 값이 오기 때문)
//    - 휴무 판정을 셋으로 분리 — 우리 가게 / 고기 업체 / 식자재 업체
//        우리 가게    화요일만. 공휴일에도 영업
//        고기 업체    화요일 + 공휴일 전부 휴무
//        식자재 업체   공휴일에도 일함
//      예전엔 하나로 묶여 있어서 공휴일 전날 발주가 이유 없이 밀렸다.
//    - 예약 시각이 이미 지난 경우(예: 화요일 21시 발주) 즉시 발송으로 전환
//
//  [v2.1 변경사항] (2026-07-17)
//    - 화요일 고정휴무 + 공휴일(정적 리스트)일 때 고기 발주 자동 지연발송을
//      일반화. 예전에는 월요일에만 이 처리가 되어 있어서, 화요일이 아닌
//      다른 휴무일(공휴일 등) 전날 주문은 그냥 평소처럼 나가버렸음.
//    - HOLIDAYS_2026 정적 목록 + isClosedDay() 헬퍼 추가. 매년 12월경
//      다음 해 공휴일을 이 목록에 추가해줘야 함.
//
//  [v2.0 변경사항]
//    - 식자재 발주 기능 통합 (food_order type)
//    - 식자재 발주: Solapi SMS/LMS 발송 (업체별 문자)
//    - 식자재 월·화 발주 → 화요일 20:30 자동 발송
//    - 식자재 발주 기록 → 기존 스프레드시트에 '식자재발주' 시트 추가
//
//  [v1.1 변경사항]
//    - 월요일 발주 시 업체 문자를 화요일 20:00으로 자동 지연 발송
//    - 화요일 발주 알림 자동 skip (백석 휴무)
// ============================================================

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  🔑 키는 코드에 적지 않는다
//
//  스크립트 속성에 저장해두면 이 파일을 통째로 복사·백업해도 키가 새지 않는다.
//  코드를 다시 붙여넣어도 키는 그대로 남는다 (예전처럼 매번 다시 넣을 필요 없음).
//
//  설정 방법 (딱 한 번만):
//    Apps Script 편집기 → 왼쪽 ⚙️ 프로젝트 설정 → 맨 아래 스크립트 속성
//    → 「스크립트 속성 추가」 로 아래 두 개 등록
//        SOLAPI_API_KEY      = 솔라피 API Key
//        SOLAPI_API_SECRET   = 솔라피 API Secret
//    → 등록 후 checkSolapiKeys() 를 실행해서 확인
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const _PROPS = PropertiesService.getScriptProperties();

// 📞 번호는 코드 밖으로 (26-10-15 · 문서/20_보안_점검표.md 3-①②) — 백석 발주와 같은 방식
//    스크립트 속성 PHONES_JSON 한 칸. 1단계에서 옛번호_ 로 채우고 2단계에서 비웁니다
// ⚠️ 26-10-15 2단계 — 번호는 스크립트 속성 PHONES_JSON 에만 (1단계 @10 에서 옮김). 속성이 지워지면 git 의 @10 판에서 다시
const 옛번호_ = { SENDER: '', 업체: {} };
function 번호표_() {
  if (번호표_.v) return 번호표_.v;
  let v = null;
  try { v = JSON.parse(_PROPS.getProperty('PHONES_JSON') || 'null'); } catch (e) {}
  if (!v && 옛번호_.SENDER) { _PROPS.setProperty('PHONES_JSON', JSON.stringify(옛번호_)); v = 옛번호_; }
  번호표_.v = v || { 업체: {} };
  return 번호표_.v;
}

const CONFIG = {
  SOLAPI_API_KEY    : (_PROPS.getProperty('SOLAPI_API_KEY')    || '').trim(),
  SOLAPI_API_SECRET : (_PROPS.getProperty('SOLAPI_API_SECRET') || '').trim(),

  // 발송이 실패했을 때 알림을 받을 이메일 (솔라피가 막혀도 이건 나감)
  OWNER_EMAIL       : 'seungjin0216@gmail.com',

  // ✅ 2026-09-09 — 솔라피 발신번호 인증 완료. 원당 관리자 번호로 바꿨습니다.
  //    이제 업체 폰에 「백석」이 아니라 이 번호로 뜹니다.
  SENDER_NUMBER     : 번호표_().SENDER || '',   // 보내는 번호 (솔라피에 인증된 것이어야 함) · 📞 PHONES_JSON

  // ⚠️ 고기 업체 번호 — 앱이 완전히 자리잡을 때까지 이 번호로 받습니다 (2026-09-09 사장님 지시)
  //    확정되면 실제 고기 업체 번호로 바꿉니다.
  VENDOR_NUMBER     : 번호표_().VENDOR || '',
  OWNER_NUMBER      : 번호표_().OWNER || '',   // 사장님

  // ⚠️ 발주·입고 알림은 껐습니다 (2026-09-09 사장님 지시 — 아무도 안 받아도 됨)
  //    아래 REMINDER_ON 을 true 로 바꾸고 이 번호를 채우면 다시 갑니다.
  WONDANG_ADMIN     : '',

  // ⚠️ 원당 카카오 채널·템플릿 (2026-09-05 옛 원당 GAS 에서 가져옴)
  //    알림톡 본문의 「원당점」은 카카오에 등록된 템플릿에 박혀 있어
  //    코드로 바꿀 수 없습니다. 반드시 원당 템플릿을 써야 합니다.
  //    백석 것을 쓰면 업체에 「백석점」으로 문자가 나갑니다.
  KAKAO: {
    PFID : 'KA01PF260410091528440VCs2PgqNVQa',
    TEMPLATES: {
      ORDER_REMINDER : 'KA01TP2604140941234231mKHLhq3ojZ', // 발주입력알림
      ORDER_REPORT   : 'KA01TP260414093815264oS5sFDXGp72', // 발주완료보고
      STOCK_REPORT   : 'KA01TP260414093919019ok4sWYRp4Rn', // 입고확인보고
      VENDOR_ORDER   : 'KA01TP260414093852592bNn53l4TM1Q', // 업체발주알림
    }
  },

  // ⚠️ 원당 목표재고 — 백석과 완전히 다릅니다 (2026-09-05 옛 원당 GAS 에서 가져옴)
  //       백석  [3,3,3,3,4,4,4]  최소1 최대2
  //       원당  [8,8,8,10,11,13,13]  최소2 최대4
  //    복제하면서 이 값을 안 바꿔서 원당 발주가 백석 양으로 나갈 뻔했습니다.
  //    요일 순서는 일·월·화·수·목·금·토 입니다.
  STOCK_RULE: {
    TARGET_BY_DAY : [8, 8, 8, 10, 11, 13, 13],
    MIN_ORDER : 2,
    MAX_ORDER : 4,
  },

  // ── [v2.0 추가] 식자재 발주 설정 ─────────────────────────
  FOOD: {
    // ⚠️ 2026-09-20 — 지점별로 탭을 나눴습니다 (사장님 요청).
    //    그전엔 백석·원당이 한 탭에 섞여 쌓여서 나중에 보기가 번거로웠습니다.
    //    ⚠️ 백석은 접미사 없이 그대로 둡니다. 기존 기록을 지키기 위해서입니다.
    //    ⚠️ 탭이 없으면 코드가 헤더까지 알아서 만듭니다. 손으로 만들 필요 없습니다.
    SHEET_NAME     : '식자재발주_원당',
    SMS_MAX_BYTES  : 90,
    LMS_MAX_BYTES  : 2000,
    // 업체 전화번호 (숫자만, 하이픈 없이) — 확인 후 채워넣기
    // ⚠️ 2026-09-12 — 화면(food.html)이 보내는 번호를 먼저 씁니다.
    //    여기는 화면이 번호를 안 보냈을 때의 예비값입니다. 둘을 같이 맞춰둡니다.
    PHONES: 번호표_().업체,   // 📞 26-10-15 스크립트 속성 PHONES_JSON
  },

  HOLIDAY_API_KEY : '',
  SPREADSHEET_ID  : '10v0LxS97dofRa_jE7U2gYzwveqrxfGirCD9B-Zuon5o',
  // ⚠️ 2026-09-20 — 지점별 탭 분리. 백석은 접미사 없음(기존 기록 유지).
  SHEET_ORDER     : '발주기록_원당',
  SHEET_STOCK     : '입고기록_원당',
  SHEET_FAIL      : '발송실패_원당',   // 실패 이력이 쌓이는 곳
};


// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  ⓪ 실패 알림 — 조용한 실패를 막는 핵심
//
//  왜 이메일인가
//    솔라피가 막혀서 실패한 건데 알림을 또 솔라피로 보내면 그것도 실패한다.
//    MailApp 은 구글 내장이라 솔라피 상태와 무관하게 나간다. 키도 필요 없다.
//    (구글 계정 기준 하루 100통까지 무료 — 실패 알림 용도로는 충분)
//
//  2026-08-11 사고
//    솔라피에 IP 접근 제한이 걸려 GAS(구글 서버 IP)가 차단됐다.
//    발송은 전부 실패했는데 로그에는 "발송 완료"만 찍혀서 아무도 몰랐다.
//    발주 문자가 안 나가면 고기가 안 들어온다. 반드시 알아야 한다.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function alertFailure(제목, 내용, 사유) {
  console.log('🚨 발송 실패 [' + 제목 + '] ' + 사유);

  // 이메일과 시트 기록은 서로 독립적으로 시도한다.
  // 하나가 실패해도 다른 하나는 남아야 한다.
  try {
    MailApp.sendEmail(
      CONFIG.OWNER_EMAIL,
      '🚨 [' + BRANCH + '] ' + 제목,
      '발송에 실패했습니다.\n' +
      '━━━━━━━━━━━━━━━━━━━━\n' +
      '내용: ' + 내용 + '\n' +
      '사유: ' + 사유 + '\n' +
      '시각: ' + formatDate(new Date()) + ' ' +
                 Utilities.formatDate(new Date(), 'Asia/Seoul', 'HH:mm') + '\n' +
      '━━━━━━━━━━━━━━━━━━━━\n\n' +
      '👉 업체에 직접 연락해서 발주하세요.\n\n' +
      '자주 나오는 원인\n' +
      ' · 허용되지 않은 IP  → 솔라피에서 IP 접근 제한 해제\n' +
      ' · 잔액 부족        → 솔라피 충전\n' +
      ' · 발신번호 미등록   → 솔라피 발신번호 등록 확인\n'
    );
  } catch (e) {
    console.log('실패 알림 메일 전송 실패: ' + e.message);
  }

  try {
    const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
    let sheet = ss.getSheetByName(CONFIG.SHEET_FAIL);
    if (!sheet) {
      sheet = ss.insertSheet(CONFIG.SHEET_FAIL);
      sheet.appendRow(['시각', '지점', '구분', '내용', '사유', '조치완료']);
      sheet.getRange(1, 1, 1, 6).setFontWeight('bold').setBackground('#fee2e2');
    }
    sheet.appendRow([
      Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd HH:mm'),
      BRANCH, 제목, 내용, 사유, '',
    ]);
  } catch (e) {
    console.log('실패 시트 기록 실패: ' + e.message);
  }
}


// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  [v2.1 추가] 화요일 고정휴무 + 공휴일 판정 (정적 목록)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 한국 공휴일은 정부가 매년 미리 발표하므로, 여기 날짜만 매년 갱신하면 됨.
// (대체공휴일 포함. 2026년: 제헌절이 18년 만에 공휴일로 재지정되어 포함됨)
const HOLIDAYS_2026 = [
  '2026-01-01', // 신정
  '2026-02-16', '2026-02-17', '2026-02-18', // 설날 연휴
  '2026-03-01', // 삼일절
  '2026-03-02', // 대체공휴일(삼일절)
  '2026-05-05', // 어린이날
  '2026-05-24', // 부처님오신날
  '2026-05-25', // 대체공휴일(부처님오신날)
  '2026-06-06', // 현충일
  '2026-07-17', // 제헌절
  '2026-08-15', // 광복절
  '2026-08-17', // 대체공휴일(광복절)
  '2026-09-24', '2026-09-25', '2026-09-26', // 추석 연휴
  '2026-10-03', // 개천절
  '2026-10-05', // 대체공휴일(개천절)
  '2026-10-09', // 한글날
  '2026-12-25', // 크리스마스
];

// ⚠️ [v2.2] "누가 쉬는 날인가" 를 셋으로 나눴습니다
//
//    예전에는 isClosedDay() 하나가 전부를 뜻해서, 공휴일이면 우리 가게도
//    쉬는 것으로 계산됐습니다. 그래서 공휴일 전날 발주가 이유 없이 밀렸습니다.
//    (2026-08-16 일요일 발주가 화요일로 밀리는 문제)
//
//    실제로는 이렇습니다.
//      우리 가게    화요일만 휴무. 공휴일에도 정상 영업
//      고기 업체    화요일 + 공휴일(빨간날) 전부 휴무 → 납품 못 받음
//      식자재 업체   공휴일에도 일함 (예외는 업체가 알아서 처리, 우리는 신경 안 씀)
//
//    셋이 다르므로 이름을 나눕니다. 하나로 묶으면 또 같은 사고가 납니다.

function isHoliday(date) {
  const key = Utilities.formatDate(date, 'Asia/Seoul', 'yyyy-MM-dd');
  return HOLIDAYS_2026.indexOf(key) !== -1;
}

// 우리 가게가 쉬는 날
// ⚠️ 원당은 연중무휴입니다 (사장님 확인). 쉬는 날이 없습니다.
//    백석은 화요일 휴무라 여기서 true 가 나옵니다.
function isOurClosedDay(date) {
  return false;
}

// 고기 업체가 쉬는 날 — 화요일 + 공휴일. 이날은 납품을 못 받는다.
function isMeatVendorClosed(date) {
  return date.getDay() === 2 || isHoliday(date);
}

// 예전 이름. 다른 곳에서 부르고 있을 수 있어 남겨둔다 (고기 기준과 같음).
function isClosedDay(date) {
  return isMeatVendorClosed(date);
}


// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  [v2.2] 영업일 개념 — 자정을 넘겨 발주해도 그 전날 영업분으로 본다
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//
//  ⚠️ 2026-08-18 사고
//     월요일 장사 마감이 늦어져 실제로는 화요일 00:35 에 발주를 넣으셨다.
//     코드는 "지금은 화요일이고 내일은 수요일(영업일)" 로 보고 즉시 발송해버렸다.
//     원래는 화요일 저녁에 모아서 보내야 했다.
//
//     가게는 자정을 넘겨 영업한다(라스트오더 23:30, 마감 00:00 무렵).
//     그래서 "달력상의 날"과 "장사하는 날"이 다르다. 이 함수가 그 차이를 메운다.
//
//  새벽 8시를 경계로 잡은 이유
//     마감 정리가 아무리 늦어도 새벽 8시를 넘기지는 않는다.
//     8시 이후에 넣는 발주는 그날 영업을 준비하며 넣는 것으로 본다.
//     (화면 쪽 food.html 의 getBusinessDate() 와 같은 기준이다. 어긋나면 안 된다.)
const BIZ_DAY_START_HOUR = 8;

// 지금이 어느 "영업일"인지 (새벽이면 전날)
function getBusinessDate(now) {
  const d = new Date(now);
  if (d.getHours() < BIZ_DAY_START_HOUR) d.setDate(d.getDate() - 1);
  return d;
}

// 영업일 기준으로 몇 시인지 — 새벽 0시 35분은 "전날 24시 35분" 으로 센다.
// 이걸 안 하면 "월요일인데 0시" 가 되어 시간 조건이 전부 무너진다.
function getBusinessHour(now) {
  const h = now.getHours();
  return h < BIZ_DAY_START_HOUR ? h + 24 : h;
}

// 이 발주를 화요일 저녁까지 모아뒀다가 보내야 하는가
//
//   영업일이 월요일   내일이 화요일(휴무)이라 납품을 못 받는다 → 수요일 납품용으로 모은다
//   영업일이 화요일   가게는 쉬지만 수요일 납품 발주를 넣는 날이다 → 저녁에 보낸다
//
// 화면(food.html)이 보내주는 delay_to_tuesday 값은 더 이상 믿지 않는다.
// 브라우저에 옛 화면이 캐시돼 있으면 틀린 값이 오기 때문이다. 서버가 직접 판단한다.
// ⚠️ 원당은 연중무휴라 미룰 일이 없습니다. 늘 즉시 발송합니다.
//    백석은 화요일 휴무라 월·화 발주를 화요일 20:30 으로 모읍니다.
//    ⚠️ 식자재 업체는 원당·백석이 같은 곳입니다. 업체 휴무는 그대로 지킵니다.
function shouldHoldUntilTuesday(now) {
  return false;
}


// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  ① HTML 반환
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function doGet(e) {
  // 🔐 26-12-27 liqfail 주소 닫음 (한 번 쓰고 끝난 정리 · 로그인 없이 열려 있었음 · 함수는 남김)
  // 📞 번호가 스크립트 속성에 있나 — 개수만 (26-10-15)
  if (e && e.parameter && e.parameter.action === 'phonesok') {
    const v = 번호표_();
    return ContentService.createTextOutput(JSON.stringify({ ok: !!_PROPS.getProperty('PHONES_JSON'), 업체수: Object.keys(v.업체 || {}).length,
      빈칸: ['SENDER', 'VENDOR', 'OWNER'].filter(function (k) { return !v[k]; }) })).setMimeType(ContentService.MimeType.JSON);
  }
  // 🏠 26-10-26 원당 직원앱 홈 — 어제·오늘 넣은 발주 (업체별 · 몇 시에) · 사장님 「어제 발주 넣은 것 · 오늘 발주 넣은 것 · 업체별로 몇 시에 넣었는지」
  //    읽기만 · 번호는 안 줌 · JSONP (callback) 도 됨
  // 🥩 26-11-01 원당 직원앱 고기입고 — 오늘 입고가 나갔나 (두 폰이 같이 봄 · 백석 meatToday 와 같은 꼴 · 원당은 입고만)
  if (e && e.parameter && e.parameter.action === 'meatToday') {
    let json;
    try { json = JSON.stringify(오늘입고_()); } catch (err) { json = JSON.stringify({ ok: false, error: err.message }); }
    if (e.parameter.callback) return ContentService.createTextOutput(e.parameter.callback + '(' + json + ')').setMimeType(ContentService.MimeType.JAVASCRIPT);
    return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
  }
  // 🧂 26-11-22 백석 직원앱 — 원당이 백석에 보낸 요청(대파김치 등) 중 아직 안 보낸 것 · 읽기만 · 14일 안
  if (e && e.parameter && e.parameter.action === 'baekReq') {
    const json = JSON.stringify(백석요청_());
    if (e.parameter.callback) return ContentService.createTextOutput(e.parameter.callback + '(' + json + ')').setMimeType(ContentService.MimeType.JAVASCRIPT);
    return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
  }
  if (e && e.parameter && e.parameter.action === 'orders') {
    const out = 발주기록_();
    const json = JSON.stringify(out);
    if (e.parameter.callback) return ContentService.createTextOutput(e.parameter.callback + '(' + json + ')').setMimeType(ContentService.MimeType.JAVASCRIPT);
    return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
  }
  return HtmlService
    .createHtmlOutputFromFile('index')
    .setTitle(BRANCH + ' 발주·입고')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}


// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  ② POST 수신
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function doPost(e) {
  let data = null;
  try {
    data = JSON.parse(e.postData.contents);
    if (data.type === 'order')      return handleOrder(data);
    if (data.type === 'stock')      return handleStock(data);
    if (data.type === 'food_order') return handleFoodOrder(data); // [v2.0]
    if (data.type === 'baek_done')  return 백석요청완료_(data);     // 🧂 26-11-22 백석에서 「원당에 보냄」
    return jsonResponse({ ok: false, message: '알 수 없는 type' });
  } catch (err) {
    console.log('doPost 오류: ' + err.message);
    같은것풀기_(data);
    return jsonResponse({ ok: false, message: err.message });
  }
}


// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  ③ 고기 발주 처리
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function handleOrder(data) {
  const gcUse  = parseFloat(data.gc_use)  || 0;
  const gcDone = parseFloat(data.gc_done) || 0;
  const gcIng  = parseFloat(data.gc_ing)  || 0;
  const dc      = parseFloat(data.dc)      || 0;
  const mc      = parseFloat(data.mc)      || 0;
  const mcMax   = data.mc_max === true;
  const extras  = data.extras || [];

  const now       = new Date();

  // [v2.2] 달력상의 오늘이 아니라 "영업일" 로 판단한다.
  //        화요일 00:35 에 넣은 발주는 월요일 영업분이다. 위 getBusinessDate 설명 참고.
  const bizNow    = getBusinessDate(now);
  const dateStr   = formatDate(bizNow);
  const dayOfWeek = bizNow.getDay();

  // [v2.1 일반화] 화요일 고정휴무 + 공휴일을 모두 반영해서 서버가 직접
  // 지연발송 여부를 판단한다 (프론트가 보내는 monday_delay 값은 더 이상 사용 안 함 —
  // 예전엔 월요일일 때만 이 처리가 됐어서 다른 휴무일 전날 주문은 그냥 나가버렸음).
  const tomorrowCheck = new Date(bizNow);
  tomorrowCheck.setDate(bizNow.getDate() + 1);

  // [v2.2] 영업일이 화요일이면 내일(수요일)이 영업일이라도 저녁까지 모아둔다.
  //        화요일은 가게가 쉬는 날이라 낮에 넣은 발주도 저녁에 한 번에 보내는 게
  //        사장님이 쓰시던 방식이다. (식자재 20:30, 고기 20:00)
  // 고기는 업체 기준으로 본다 — 업체가 쉬면 납품을 못 받으므로 다음 영업일로 미룬다.
  const isMondayDelay = isMeatVendorClosed(tomorrowCheck) || isOurClosedDay(bizNow);

  const currentStock = gcUse + gcDone + gcIng;
  const target       = getTargetWithHoliday(now, dayOfWeek);
  const rawOrder     = target - currentStock;
  const calcOrder    = rawOrder <= 0 ? 0 : Math.round(rawOrder);
  const gcOrder      = Math.min(Math.max(calcOrder, CONFIG.STOCK_RULE.MIN_ORDER), CONFIG.STOCK_RULE.MAX_ORDER);

  console.log('발주계산 | 요일:' + dayOfWeek + ' 현재고:' + currentStock + ' 목표:' + target + ' 계산:' + calcOrder + ' 최종:' + gcOrder + ' 지연발송:' + isMondayDelay);

  logOrderToSheet(dateStr, gcUse, gcDone, gcIng, currentStock, target, gcOrder, dc, mc, extras, isMondayDelay);

  const orderParts = ['곱창 ' + gcOrder + '개'];
  if (dc > 0) orderParts.push('대창 ' + dc + '개');
  if (mcMax)       orderParts.push('막창 최대치');
  else if (mc > 0) orderParts.push('막창 ' + mc + '개');
  if (extras.length > 0) orderParts.push(extras.join(' · '));
  const orderSummary = orderParts.join(' / ');

  const baseTarget  = CONFIG.STOCK_RULE.TARGET_BY_DAY[dayOfWeek];
  const holidayNote = target > baseTarget ? ' (+1 연휴보정)' : '';
  const minNote     = gcOrder === CONFIG.STOCK_RULE.MIN_ORDER && calcOrder < CONFIG.STOCK_RULE.MIN_ORDER ? ' (최소' + CONFIG.STOCK_RULE.MIN_ORDER + '개 적용)' : '';
  const maxNote     = gcOrder === CONFIG.STOCK_RULE.MAX_ORDER && calcOrder > CONFIG.STOCK_RULE.MAX_ORDER ? ' (최대' + CONFIG.STOCK_RULE.MAX_ORDER + '개 적용)' : '';
  const bigoNote    = holidayNote + minNote + maxNote;

  if (isMondayDelay) {
    // [v2.1] 실제 발송 시점(마지막 휴무일 저녁 20시)을 계산 — 휴무일이
    // 연달아 겹쳐도(예: 공휴일+화요일) 정확한 다음 영업일까지 자동으로 건너뜀
    let deliveryDay = new Date(bizNow);
    deliveryDay.setDate(bizNow.getDate() + 1);
    while (isMeatVendorClosed(deliveryDay)) {
      deliveryDay.setDate(deliveryDay.getDate() + 1);
    }
    const sendDay = new Date(deliveryDay);
    sendDay.setDate(deliveryDay.getDate() - 1);
    sendDay.setHours(20, 0, 0, 0);

    const DOW_KR = ['일', '월', '화', '수', '목', '금', '토'];
    const sendDayLabel = DOW_KR[sendDay.getDay()] + '요일';

    // [v2.2] 예약 시각이 이미 지났으면 트리거를 걸 수 없다.
    //        예: 화요일 21시에 발주 → 화요일 20시는 이미 과거.
    //        이 경우 모아둘 이유가 없으므로 바로 보낸다.
    if (sendDay.getTime() <= now.getTime()) {
      console.log('예약 시각이 이미 지남 → 즉시 발송으로 전환 (' + sendDayLabel + ' 20:00)');
      const rn = sendAlimtalk(CONFIG.VENDOR_NUMBER, CONFIG.KAKAO.TEMPLATES.VENDOR_ORDER, {
        '날짜'     : dateStr,
        '발주요약' : orderSummary,
      });
      if (!rn.ok) {
        alertFailure('고기 발주 업체 발송 실패 (예약시각 경과분)', orderSummary, rn.error);
        return jsonResponse({ ok: false, gc_order: gcOrder, target: target, error: rn.error });
      }
      sendAlimtalk(CONFIG.OWNER_NUMBER, CONFIG.KAKAO.TEMPLATES.ORDER_REPORT, {
        '날짜'     : dateStr,
        '쓰는것'   : String(gcUse),
        '연육완료' : String(gcDone),
        '연육중'   : String(gcIng),
        '목표'     : String(target) + (bigoNote ? bigoNote : ''),
        '발주요약' : orderSummary + '\n▶ 예약시각이 지나 바로 발송했습니다',
      });
      return jsonResponse({ ok: true, gc_order: gcOrder, target: target });
    }

    const props = PropertiesService.getScriptProperties();
    props.setProperty('PENDING_MONDAY_ORDER', JSON.stringify({
      dateStr      : dateStr,
      orderSummary : orderSummary,
    }));

    ScriptApp.getProjectTriggers().forEach(function(t) {
      if (t.getHandlerFunction() === 'sendPendingMondayOrder') ScriptApp.deleteTrigger(t);
    });

    ScriptApp.newTrigger('sendPendingMondayOrder').timeBased().at(sendDay).create();

    console.log('휴무 감지 → 발주 예약 완료 → ' + sendDayLabel + ' 20:00 업체 발송 예정: ' + orderSummary);

    const rp = sendAlimtalk(CONFIG.OWNER_NUMBER, CONFIG.KAKAO.TEMPLATES.ORDER_REPORT, {
      '날짜'     : dateStr + ' ⏰예약',
      '쓰는것'   : String(gcUse),
      '연육완료' : String(gcDone),
      '연육중'   : String(gcIng),
      '목표'     : String(target) + (bigoNote ? bigoNote : ''),
      '발주요약' : orderSummary + '\n▶ ' + sendDayLabel + ' 20:00 업체 자동발송',
    });

    // 예약 자체는 저장됐으므로 실패해도 발주는 살아있다.
    // 다만 "예약됐다"는 확인을 못 받으신 상태이므로 알려드린다.
    if (!rp.ok) {
      alertFailure('발주 예약 확인 알림톡 실패 (예약 자체는 정상)',
                   orderSummary + ' → ' + sendDayLabel + ' 20:00 발송 예정', rp.error);
    }

    return jsonResponse({ ok: true, gc_order: gcOrder, target: target, scheduled: true });
  }

  const r1 = sendAlimtalk(CONFIG.OWNER_NUMBER, CONFIG.KAKAO.TEMPLATES.ORDER_REPORT, {
    '날짜'     : dateStr,
    '쓰는것'   : String(gcUse),
    '연육완료' : String(gcDone),
    '연육중'   : String(gcIng),
    '목표'     : String(target) + (bigoNote ? bigoNote : ''),
    '발주요약' : orderSummary,
  });

  const r2 = sendAlimtalk(CONFIG.VENDOR_NUMBER, CONFIG.KAKAO.TEMPLATES.VENDOR_ORDER, {
    '날짜'     : dateStr,
    '발주요약' : orderSummary,
  });

  // 업체 발송(r2)이 진짜다. 사장님 보고(r1)는 못 받아도 발주는 나가야 한다.
  if (!r2.ok) {
    alertFailure('고기 발주 업체 발송 실패', orderSummary, r2.error);
    return jsonResponse({ ok: false, gc_order: gcOrder, target: target, error: r2.error });
  }
  if (!r1.ok) {
    console.log('사장님 보고 알림톡만 실패 (업체 발송은 성공): ' + r1.error);
  }

  return jsonResponse({ ok: true, gc_order: gcOrder, target: target });
}


// ── 휴무일(화요일+공휴일) 20:00 고기 발주 트리거 [v2.1 일반화] ──
function sendPendingMondayOrder() {
  const props      = PropertiesService.getScriptProperties();
  const pendingStr = props.getProperty('PENDING_MONDAY_ORDER');
  if (!pendingStr) { console.log('예약된 발주 없음 → 종료'); return; }

  const pending = JSON.parse(pendingStr);
  props.deleteProperty('PENDING_MONDAY_ORDER');

  const r = sendAlimtalk(CONFIG.VENDOR_NUMBER, CONFIG.KAKAO.TEMPLATES.VENDOR_ORDER, {
    '날짜'     : pending.dateStr,
    '발주요약' : pending.orderSummary,
  });

  // 트리거는 성공·실패와 무관하게 정리한다 (안 지우면 다음 예약과 겹친다)
  ScriptApp.getProjectTriggers().forEach(function(t) {
    if (t.getHandlerFunction() === 'sendPendingMondayOrder') ScriptApp.deleteTrigger(t);
  });

  if (!r.ok) {
    // 예약 발송은 사장님이 화면을 보고 있지 않은 시각(20:00)에 돌아간다.
    // 여기서 놓치면 다음 날 고기가 안 들어온다.
    alertFailure('예약 고기 발주 업체 발송 실패', pending.orderSummary, r.error);
    return;
  }

  console.log('예약 발주 업체 발송 완료: ' + pending.orderSummary);
}


// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  ④ 입고 처리 (기존 그대로)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
/* 🥩 26-11-01 사장님: 「11월달부터 백석처럼 고기 입고 넣어서 자동 손익계산서 만들기.
     (백석과 다르게 발주는 필요없고 입고만 동일하게 하면됨 … 반영되는 단가 등은 백석과 동일)」
   → 백석 handleStock 과 같은 순서: 3분 안 같은 것 건너뜀 · 같은 날 다시 오면 정정(앞 줄 H 「대체됨」) · H 상태 · I 보낸 시각
   ⚠️ 손익 GAS syncMeatCosts('원당점') 가 「입고기록_원당」 탭 A~H 를 읽습니다 — 칸 순서를 바꾸지 말 것
   입고 알림: 원당 사장님(OWNER_NUMBER)에게만 · 고기업체에는 안 감 (원당은 발주를 안 씀) */
const 원당입고알림_ = '사장님';   // 26-11-01 사장님 「백석 사장님이 받는 것처럼 원당 사장님한테만 카톡 알림」 · '없음' | '사장님' | '사장님+업체'
function handleStock(data) {
  if (방금같은것_('stock', data)) { console.log('같은 입고가 3분 안에 또 옴 → 건너뜀'); return jsonResponse({ ok: true, dup: true }); }
  const gc     = parseInt(data.gc)  || 0;
  const dc     = parseInt(data.dc)  || 0;
  const mc     = parseInt(data.mc)  || 0;
  const bs     = parseInt(data.bs)  || 0;
  const extras = data.extras || [];

  const dateStr = formatDate(new Date());
  const 앞입고수 = 앞줄대체_(CONFIG.SHEET_STOCK, dateStr, 8), 입고정정 = 앞입고수 > 0;
  if (입고정정) console.log('정정 입고 | 앞 입고 ' + 앞입고수 + '줄 대체됨');
  logStockToSheet(dateStr, gc, dc, mc, bs, extras);

  if (원당입고알림_ === '없음') return jsonResponse({ ok: true, correction: 입고정정 });
  const stockParts = [];
  if (gc > 0) stockParts.push('곱창 ' + gc + '개');
  if (dc > 0) stockParts.push('대창 ' + dc + '개');
  if (mc > 0) stockParts.push('막창 ' + mc + '개');
  if (bs > 0) stockParts.push('박스 ' + bs + '개');
  if (extras.length > 0) stockParts.push(extras.join(' · '));
  const stockSummary = stockParts.length > 0 ? stockParts.join(' / ') : '입고 없음';
  const stockVars = { '날짜': dateStr + (입고정정 ? ' ⚠️정정' : ''), '입고요약': (입고정정 ? '⚠️ 정정 — 앞서 보낸 입고 대신 이것입니다\n' : '') + stockSummary };
  const 받는곳 = 원당입고알림_ === '사장님+업체' ? [CONFIG.OWNER_NUMBER, CONFIG.VENDOR_NUMBER] : [CONFIG.OWNER_NUMBER];
  const rs = 받는곳.map(function (n) { return sendAlimtalk(n, CONFIG.KAKAO.TEMPLATES.STOCK_REPORT, stockVars); });
  const 실패 = rs.filter(function (r) { return !r.ok; })[0];
  if (실패) { alertFailure('입고 알림 발송 실패', stockSummary, 실패.error); return jsonResponse({ ok: false, error: 실패.error }); }   // ⚠️ 기록은 이미 남음
  return jsonResponse({ ok: true, correction: 입고정정 });
}

/** 3분 안에 똑같은 것이 또 오면 true (백석 방금같은것_ 그대로 · 날짜 칸은 빼고 비교) */
function 방금같은것_(종류, data) {
  const 내용 = JSON.stringify(data, function (k, v) { return k === 'date' ? undefined : v; });
  const key = 'dup_' + 종류 + '_' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, 내용, Utilities.Charset.UTF_8));
  const cache = CacheService.getScriptCache();
  if (cache.get(key)) return true;
  cache.put(key, '1', 180);
  data._dup = key;   // 처리 못 했으면 같은것풀기_ 로 풀어 줌
  return false;
}
/* 🔓 26-12-29 처리하다 오류가 났거나 업체 카톡이 거절됐으면 표시를 풂 — 안 풀면 3분 안에 다시 눌러도 「이미 들어감」이 됨 (거짓 보냄) */
function 같은것풀기_(data) { try { if (data && data._dup) CacheService.getScriptCache().put(data._dup, '', 1); } catch (e) {} }
/** 같은 날 원당점 앞 줄에 「대체됨」 — 고친 수만 돌려줌 (백석 앞줄대체_ 와 같음 · 지점만 원당점) */
function 앞줄대체_(시트이름, dateStr, 상태열) {
  const sheet = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID).getSheetByName(시트이름);
  if (!sheet || sheet.getLastRow() < 2) return 0;
  const h = sheet.getRange(1, 상태열, 1, 2).getValues()[0];
  if (!h[0]) sheet.getRange(1, 상태열).setValue('상태');
  if (!h[1]) sheet.getRange(1, 상태열 + 1).setValue('보낸 시각');
  const n = Math.min(300, sheet.getLastRow() - 1), 시작 = sheet.getLastRow() - n + 1;
  const v = sheet.getRange(시작, 1, n, 상태열).getValues();
  let 수 = 0;
  for (let i = 0; i < v.length; i++) {
    if (String(v[i][0]).trim() !== dateStr || String(v[i][1]).trim() !== BRANCH) continue;
    if (String(v[i][상태열 - 1]).trim() === '대체됨') continue;
    sheet.getRange(시작 + i, 상태열).setValue('대체됨'); 수++;
  }
  return 수;
}
/** 오늘 입고가 나갔나 — 보낸 시각 또는 null (읽기만) */
function 오늘입고_() {
  const 오늘 = formatDate(new Date());
  const sh = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID).getSheetByName(CONFIG.SHEET_STOCK);
  if (!sh || sh.getLastRow() < 2) return { ok: true, date: 오늘, stock: null };
  const n = Math.min(100, sh.getLastRow() - 1), 폭 = Math.min(9, sh.getLastColumn());
  const v = sh.getRange(sh.getLastRow() - n + 1, 1, n, 폭).getValues();
  for (let i = v.length - 1; i >= 0; i--) {
    if (String(v[i][0]).trim() !== 오늘 || String(v[i][1]).trim() !== BRANCH) continue;
    if (String(v[i][7] || '').trim() === '대체됨') continue;
    return { ok: true, date: 오늘, stock: String(v[i][8] || '').trim() || '보냄' };
  }
  return { ok: true, date: 오늘, stock: null };
}
function 오늘입고_확인() { Logger.log(JSON.stringify(오늘입고_())); }


// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  ⑤ [v2.0] 식자재 발주 처리
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// ══════════════════════════════════════════════════════════
//  같은 발주가 두 번 나가는 것을 막습니다 (2026-09-22)
//
//  2026-09-19 무슨 일이 있었나
//    콩나물 문자가 1분 안에 세 번 나갔습니다. 주류는 9/17 에 여섯 번 나갔습니다.
//
//  왜 그랬나 — 직원 잘못이 아닙니다
//    ① 누름 → 서버가 문자를 보냄 → 시트에 찍힘
//    ② 그런데 화면이 답장을 못 받음 → 「오류」 창이 뜸
//    ③ 직원 눈에는 실패로 보임 → 또 누름 → 또 나감
//
//  ⚠️ 그래서 화면을 믿지 않고 서버가 직접 막습니다.
//     같은 업체에 같은 내용이 10분 안에 또 오면 문자를 안 보냅니다.
//     ⚠️ 내용이 다르면 (추가 발주면) 그냥 나갑니다. 막는 건 똑같은 재전송뿐입니다.
// ══════════════════════════════════════════════════════════

const 중복막는시간_분 = 10;

function 중복인가_(supplier, body) {
  try {
    const key   = '최근발송_' + supplier;
    const props = PropertiesService.getScriptProperties();
    const raw   = props.getProperty(key);
    const 지금   = new Date().getTime();

    if (raw) {
      const 전 = JSON.parse(raw);
      if (전.body === body && 지금 - 전.at < 중복막는시간_분 * 60 * 1000) {
        const 분전 = Math.round((지금 - 전.at) / 60000);
        console.log('⚠️ 같은 발주가 ' + 분전 + '분 전에 나갔습니다 → 안 보냅니다 | ' + supplier);
        return true;
      }
    }
    props.setProperty(key, JSON.stringify({ body: body, at: 지금 }));
    return false;
  } catch (err) {
    // ⚠️ 여기서 막히면 발주가 아예 안 나갑니다. 못 확인하면 그냥 보냅니다.
    console.log('중복 확인 실패 → 그냥 보냅니다: ' + err.message);
    return false;
  }
}

/* 🔓 26-12-29 문자 회사가 거절한 것 = 확실히 안 감 → 표시를 풂. 안 풀면 10분 안에 다시 눌러도 「이미 나감」이 되고 문자는 안 감 (거짓 보냄)
   ⚠️ 답을 못 받은 것(모름)은 갔을 수도 있어 풀지 않음 (9/17 주류 6통) */
function 중복풀기_(supplier) { try { PropertiesService.getScriptProperties().setProperty('최근발송_' + supplier, JSON.stringify({ body: '', at: 0 })); } catch (e) {} }

function handleFoodOrder(data) {
  let msgs      = data.messages || [];
  const now     = new Date();
  const bizNow  = getBusinessDate(now);
  const dateStr = formatDate(bizNow);

  // [v2.2] 화면이 보내주는 delay_to_tuesday 를 그대로 믿지 않고 서버가 다시 판단한다.
  //
  //   왜 바꿨나 — 2026-08-18
  //     화면(food.html)이 날짜는 영업일로 보면서 시각은 실제 시계로 봤다.
  //     그래서 화요일 00:35 에 넣은 월요일 영업분 발주가 "월요일 0시" 로 판단되어
  //     즉시 발송으로 나가버렸다. 화요일 저녁에 나갔어야 했다.
  //
  //   화면도 같이 고쳤지만, 브라우저에 옛 화면이 캐시돼 있으면 또 틀린 값이 온다.
  //   고기 발주는 이미 서버가 직접 판단하고 있었다. 식자재도 같은 방식으로 맞춘다.
  const delayed  = shouldHoldUntilTuesday(now);
  const 화면판단  = data.delay_to_tuesday === true;
  if (delayed !== 화면판단) {
    console.log('⚠️ 화면과 서버 판단이 다름 → 서버 기준 적용 | 화면:' + 화면판단 +
                ' 서버:' + delayed + ' (영업일 ' + dateStr + ', 실제 ' + now + ')');
  }

  if (msgs.length === 0) return jsonResponse({ ok: false, message: '발주 항목 없음' });

  /* 🧂 26-11-22 사장님 「원당에서 백석-대파김치 시키면 문자가 가게끔 하는데 문자 대신에 백석 매장통합앱에 뜨게끔 하자.
        원당에서 대파김치를 몇 요일에 신청했다가 뜨게끔 · 그거 보고 가능한 날에 준비해서 보내 주는 식으로」
     → 「백석」 앞으로 간 것은 문자를 안 보내고 시트에만 (채널 「앱」 · H칸 상태) → 백석 직원앱이 ?action=baekReq 로 읽어 「원당 요청」 카드
       백석에서 「원당에 보냄」 누르면 {type:'baek_done'} → H칸 「완료 MM/dd HH:mm」 */
  const 앱업체 = ['백석'];
  msgs.forEach(function (m) { if (앱업체.indexOf(m.supplier) >= 0) m.channel = '앱'; });
  // 🔴 26-12-29 같은 것 막기를 **기록하기 전에** — 전에는 문자는 막아도 기록이 두 줄 남아 손익 주류값이 두 번 잡혔음
  const 건너뜀 = [], 전부 = msgs;
  msgs = msgs.filter(function (m) { if (중복인가_(m.supplier, m.body)) { 건너뜀.push(m.supplier); return false; } return true; });
  const 결과앞 = 전부.filter(function (m) { return 건너뜀.indexOf(m.supplier) >= 0; }).map(function (m) { return { supplier: m.supplier, ok: true, skipped: true }; })
    .concat(msgs.filter(function (m) { return 앱업체.indexOf(m.supplier) >= 0; }).map(function (m) { return { supplier: m.supplier, ok: true, channel: '앱' }; }));
  if (!msgs.length) return jsonResponse({ ok: true, results: 결과앞, skipped: 건너뜀 });
  const 문자로 = msgs.filter(function (m) { return 앱업체.indexOf(m.supplier) < 0; });

  // 스프레드시트 기록 (즉시 / 예약 모두)
  const 기록줄 = logFoodOrderToSheet(dateStr, msgs, delayed && 문자로.length > 0) || {};
  msgs = 문자로;
  if (!msgs.length) return jsonResponse({ ok: true, app: true, results: 결과앞, skipped: 건너뜀 });

  if (delayed && scheduleFoodTrigger(now)) {
    // 월·화 발주 → 화요일 20:30 예약
    savePendingFoodOrder(msgs, dateStr);

    console.log('식자재 발주 화요일 예약 완료: ' + dateStr);
    return jsonResponse({ ok: true, status: 'scheduled' });

  } else {
    // [v2.2] 예약 시각(화요일 20:30)이 이미 지났으면 모아둘 이유가 없다 → 즉시 발송
    // 즉시 발송
    const results = 결과앞;
    const 실패   = [];
    msgs.forEach(function(m) {
      const phone = String(CONFIG.FOOD.PHONES[m.supplier] || '').replace(/-/g, '');   // 🔴 26-10-15 등록 번호만 (화면이 보낸 번호 무시 · 보안 3-①)
      if (!phone) {
        console.log(m.supplier + ' 전화번호 없음 → skip');
        results.push({ supplier: m.supplier, ok: false, message: '전화번호 없음' });
        실패.push(m.supplier + ': 전화번호 없음');
        중복풀기_(m.supplier); 발송실패표시_(기록줄[m.supplier]);
        return;
      }

      const r = sendFoodSms(phone, m.body, m.channel);
      results.push({ supplier: m.supplier, ok: r.ok, channel: m.channel });
      if (!r.ok) { 실패.push(m.supplier + ': ' + r.message); 발송실패표시_(기록줄[m.supplier]); if (!r.모름) 중복풀기_(m.supplier); }
    });

    if (실패.length) {
      alertFailure(
        '식자재 발주 발송 실패 (' + 실패.length + '/' + msgs.length + '건)',
        buildFoodOwnerSummary(msgs),
        실패.join(' / ')
      );
      return jsonResponse({ ok: false, results: results, failed: 실패 });
    }

    if (건너뜀.length) {
      console.log('중복이라 안 보낸 업체: ' + 건너뜀.join(', '));
    }
    console.log('식자재 발주 즉시 발송 완료: ' + dateStr);
    return jsonResponse({ ok: true, results: results, skipped: 건너뜀 });
  }
}


// ── 화요일 20:30 식자재 트리거 설정 ──────────────────────────
// Returns: true = 예약 완료 / false = 예약 시각이 이미 지나 예약할 수 없음
function scheduleFoodTrigger(now) {
  // 기존 트리거 중복 제거
  ScriptApp.getProjectTriggers().forEach(function(t) {
    if (t.getHandlerFunction() === 'sendPendingFoodOrder') ScriptApp.deleteTrigger(t);
  });

  // [v2.2] 달력상의 오늘이 아니라 영업일 기준으로 화요일을 찾는다.
  //        화요일 00:35 은 월요일 영업분이므로 "다음 날(화요일) 20:30" 이 맞다.
  //        예전 코드는 now.getDay() 를 써서 이때 화요일(2)로 보고
  //        그날 20:30 으로 잡았는데, 그건 우연히 맞았을 뿐 의미가 달랐다.
  const bizNow      = getBusinessDate(now);
  const triggerTime = new Date(bizNow);
  if (bizNow.getDay() === 1) triggerTime.setDate(bizNow.getDate() + 1); // 월요일 영업분 → 화요일
  triggerTime.setHours(20, 30, 0, 0);

  // 예약 시각이 이미 지났으면 트리거를 걸 수 없다 (예: 화요일 21시 발주).
  if (triggerTime.getTime() <= now.getTime()) {
    console.log('식자재 예약 시각이 이미 지남 → 예약 불가 (' + triggerTime + ')');
    return false;
  }

  ScriptApp.newTrigger('sendPendingFoodOrder').timeBased().at(triggerTime).create();
  console.log('식자재 발주 트리거 설정: ' + triggerTime);
  return true;
}


// ── 식자재 예약 저장 ──────────────────────────────────────────
function savePendingFoodOrder(msgs, dateStr) {
  PropertiesService.getScriptProperties().setProperty(
    'PENDING_FOOD_ORDER',
    JSON.stringify({ msgs: msgs, dateStr: dateStr })
  );
}


// ── 화요일 20:30 자동 실행 (트리거 함수) ─────────────────────
function sendPendingFoodOrder() {
  const props = PropertiesService.getScriptProperties();
  const raw   = props.getProperty('PENDING_FOOD_ORDER');
  if (!raw) { console.log('예약된 식자재 발주 없음'); return; }

  const pending = JSON.parse(raw);
  props.deleteProperty('PENDING_FOOD_ORDER');

  const 실패 = [];
  pending.msgs.forEach(function(m) {
    const phone = String(CONFIG.FOOD.PHONES[m.supplier] || '').replace(/-/g, '');   // 🔴 26-10-15 등록 번호만 (보안 3-①)
    if (!phone) {
      console.log(m.supplier + ' 전화번호 없음 → skip');
      실패.push(m.supplier + ': 전화번호 없음');
      return;
    }
    const r = sendFoodSms(phone, m.body, m.channel);
    if (!r.ok) 실패.push(m.supplier + ': ' + r.message);
  });

  // 실행된 트리거 자체 삭제
  ScriptApp.getProjectTriggers().forEach(function(t) {
    if (t.getHandlerFunction() === 'sendPendingFoodOrder') ScriptApp.deleteTrigger(t);
  });

  if (실패.length) {
    // 업체별로 메일이 쏟아지지 않게 한 통으로 모아서 보낸다
    alertFailure(
      '예약 식자재 발주 발송 실패 (' + 실패.length + '/' + pending.msgs.length + '건)',
      buildFoodOwnerSummary(pending.msgs),
      실패.join(' / ')
    );
    return;
  }

  console.log('화요일 예약 식자재 발주 발송 완료');
}


// ── 식자재 채널별 발송 라우터 ─────────────────────────────────
function sendFoodSms(to, body, channel) {
  // KAKAO 채널은 알림톡 템플릿 없으므로 LMS로 대체
  if (channel === 'KAKAO') return sendSms(to, body, 'LMS');
  return sendSms(to, body, channel || 'SMS');
}


// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  ⑥ 목표재고 계산 / 공휴일 보정 (기존 그대로)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function getTargetWithHoliday(today, dayOfWeek) {
  const base = CONFIG.STOCK_RULE.TARGET_BY_DAY[dayOfWeek];
  if (checkUpcomingHoliday(today)) {
    console.log('공휴일 감지 → 목표재고 +1개 보정 (' + base + ' → ' + (base + 1) + ')');
    return base + 1;
  }
  return base;
}

function checkUpcomingHoliday(today) {
  if (CONFIG.HOLIDAY_API_KEY) {
    try {
      const year         = today.getFullYear();
      const month        = today.getMonth() + 1;
      const holidays     = getPublicHolidays(year, month);
      const nextMonth    = month === 12 ? 1 : month + 1;
      const nextYear     = month === 12 ? year + 1 : year;
      const holidaysNext = getPublicHolidays(nextYear, nextMonth);
      const all          = holidays.concat(holidaysNext);
      for (let i = 1; i <= 7; i++) {
        const d   = new Date(today);
        d.setDate(today.getDate() + i);
        const key = String(d.getFullYear()) +
          String(d.getMonth()+1).padStart(2,'0') +
          String(d.getDate()).padStart(2,'0');
        if (all.includes(key)) { console.log('공휴일 감지: ' + key); return true; }
      }
      return false;
    } catch (err) {
      console.log('공휴일 API 오류 → 주말 체크로 대체: ' + err.message);
    }
  }
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  const dow = tomorrow.getDay();
  return (dow === 5 || dow === 6);
}

function getPublicHolidays(year, month) {
  const url =
    'https://apis.data.go.kr/B090041/openapi/service/SpcdeInfoService/getRestDeInfo' +
    '?serviceKey=' + encodeURIComponent(CONFIG.HOLIDAY_API_KEY) +
    '&solYear=' + year +
    '&solMonth=' + String(month).padStart(2,'0') +
    '&_type=json&numOfRows=50';
  const res   = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
  const json  = JSON.parse(res.getContentText());
  const items = json?.response?.body?.items?.item;
  if (!items) return [];
  const list  = Array.isArray(items) ? items : [items];
  return list.map(function(item) { return String(item.locdate); });
}


// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  ⑦ 알림 트리거 (기존 그대로)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function sendOrderReminder() {
  if (!REMINDER_ON) { console.log('발주 알림 꺼짐 (REMINDER_ON=false) → skip'); return; }
  const now       = new Date();
  const dayOfWeek = now.getDay();
  if (dayOfWeek === 6) { console.log('토요일 → 발주 알림 skip'); return; }
  // ⚠️ 원당은 연중무휴라 화요일에도 발주 알림을 보냅니다.
  //    백석은 화요일 휴무라 여기서 건너뜁니다. 복제하면서 그대로 따라올 뻔했습니다.
  if (isOurClosedDay(now)) { console.log('휴무일 → 발주 알림 skip'); return; }
  if (isTomorrowNoDelivery(now)) { console.log('내일 납품 없음 → 발주 알림 skip'); return; }

  const dateStr   = formatDate(now);
  const webAppUrl = ScriptApp.getService().getUrl();
  const r = sendAlimtalk(CONFIG.WONDANG_ADMIN, CONFIG.KAKAO.TEMPLATES.ORDER_REMINDER, {
    '날짜' : dateStr,
    '링크' : webAppUrl,
  });
  // 알림이 안 오면 발주 자체를 잊어버린다. 이것도 알아야 한다.
  if (!r.ok) alertFailure('발주 알림 발송 실패', dateStr + ' 발주 알림', r.error);
}

function sendStockReminder() {
  if (!REMINDER_ON) { console.log('입고 알림 꺼짐 (REMINDER_ON=false) → skip'); return; }
  const now       = new Date();
  const dayOfWeek = now.getDay();
  if (dayOfWeek === 6) { console.log('토요일 → 입고 알림 skip'); return; }
  if (isTomorrowNoDelivery(now)) { console.log('내일 납품 없음 → 입고 알림 skip'); return; }

  const dateStr   = formatDate(now);
  const webAppUrl = ScriptApp.getService().getUrl();
  const r = sendAlimtalk(CONFIG.WONDANG_ADMIN, CONFIG.KAKAO.TEMPLATES.ORDER_REMINDER, {
    '날짜' : dateStr,
    '링크' : webAppUrl,
  });
  if (!r.ok) alertFailure('입고 알림 발송 실패', dateStr + ' 입고 알림', r.error);
}

function isTomorrowNoDelivery(today) {
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  const dow = tomorrow.getDay();
  if (dow === 0) return true;
  if (CONFIG.HOLIDAY_API_KEY) {
    try {
      const year     = tomorrow.getFullYear();
      const month    = tomorrow.getMonth() + 1;
      const holidays = getPublicHolidays(year, month);
      const key      = String(year) + String(month).padStart(2,'0') + String(tomorrow.getDate()).padStart(2,'0');
      if (holidays.includes(key)) { console.log('내일 공휴일: ' + key); return true; }
    } catch (err) { console.log('공휴일 API 오류: ' + err.message); }
  }
  return false;
}


// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  ⑧ Solapi 카카오 알림톡 발송 (기존 그대로)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//
// 반환값: { ok: true } 또는 { ok: false, error: '사유' }
//   예전에는 아무것도 돌려주지 않아서, 호출한 쪽이 실패를 알 방법이 없었다.
//   그래서 실패해도 다음 줄에서 "발송 완료" 를 찍어버렸다. (2026-08-11 사고)
//
function sendAlimtalk(to, templateId, variables) {
  if (!CONFIG.SOLAPI_API_KEY || !CONFIG.SOLAPI_API_SECRET) {
    return { ok: false, error: '솔라피 키 미설정 — 프로젝트 설정 > 스크립트 속성 확인' };
  }

  const date      = new Date().toISOString();
  const salt      = Utilities.getUuid();
  const signature = computeHmac(CONFIG.SOLAPI_API_SECRET, date + salt);

  const fv = {};
  Object.keys(variables).forEach(function(k) {
    fv[k.startsWith('#{') ? k : '#{' + k + '}'] = variables[k];
  });
  console.log('전송 변수: ' + JSON.stringify(fv));

  const payload = {
    message: {
      to           : to,
      from         : CONFIG.SENDER_NUMBER,
      kakaoOptions : {
        pfId       : CONFIG.KAKAO.PFID,
        templateId : templateId,
        variables  : fv,
      }
    }
  };

  try {
    const res = UrlFetchApp.fetch('https://api.solapi.com/messages/v4/send', {
      method             : 'post',
      contentType        : 'application/json',
      headers            : {
        'Authorization' : 'HMAC-SHA256 apiKey=' + CONFIG.SOLAPI_API_KEY + ', date=' + date + ', salt=' + salt + ', signature=' + signature
      },
      payload            : JSON.stringify(payload),
      muteHttpExceptions : true,
    });

    const result = JSON.parse(res.getContentText());
    if (result.errorCode) {
      console.log('알림톡 오류: ' + JSON.stringify(result));
      return { ok: false, error: (result.errorMessage || result.errorCode) };
    }
    console.log('알림톡 발송완료 → ' + to + ' | ' + templateId);
    return { ok: true };

  } catch (err) {
    console.log('알림톡 예외: ' + err.message);
    return { ok: false, 모름: true, error: err.message };   // 모름 = 거절이 아니라 답을 못 받음 (갔을 수도 있음)
  }
}


// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  ⑨ [v2.0] Solapi SMS / LMS 발송 (식자재 발주용)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function sendSms(to, text, type) {
  // type 미지정이면 바이트 수로 자동 판단
  if (!type) type = getByteLen(text) > CONFIG.FOOD.SMS_MAX_BYTES ? 'LMS' : 'SMS';

  const date = new Date().toISOString();
  const salt = Utilities.getUuid();
  const sig  = computeHmac(CONFIG.SOLAPI_API_SECRET, date + salt);

  const payload = {
    message: {
      to   : to.replace(/-/g, ''),
      from : CONFIG.SENDER_NUMBER,
      text : text,
      type : type,
    }
  };

  try {
    const res = UrlFetchApp.fetch('https://api.solapi.com/messages/v4/send', {
      method             : 'post',
      contentType        : 'application/json',
      headers            : {
        'Authorization' : 'HMAC-SHA256 apiKey=' + CONFIG.SOLAPI_API_KEY + ', date=' + date + ', salt=' + salt + ', signature=' + sig
      },
      payload            : JSON.stringify(payload),
      muteHttpExceptions : true,
    });
    const result = JSON.parse(res.getContentText());
    if (result.errorCode) {
      console.log('SMS 오류 [' + to + '] ' + JSON.stringify(result));
      return { ok: false, message: result.errorCode };
    }
    console.log('SMS 발송완료 → ' + to + ' (' + type + ')');
    return { ok: true };
  } catch (err) {
    console.log('SMS 예외: ' + err.message);
    return { ok: false, 모름: true, message: err.message };   // 모름 = 거절이 아니라 답을 못 받음 (갔을 수도 있음 → 같은 것 막기를 풀지 않음)
  }
}


// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  ⑩ 스프레드시트 기록
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function logOrderToSheet(dateStr, gcUse, gcDone, gcIng, total, target, gcOrder, dc, mc, extras, isMondayDelay) {
  const ss    = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  const sheet = ss.getSheetByName(CONFIG.SHEET_ORDER) || ss.insertSheet(CONFIG.SHEET_ORDER);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(['날짜','지점','쓰는것','연육완료','연육중','현재고','목표','발주(곱창)','대창','막창','추가주문','비고']);
  }
  const baseTarget  = CONFIG.STOCK_RULE.TARGET_BY_DAY[new Date().getDay()];
  const holidayNote = target > baseTarget ? '연휴보정' : '-';
  const delayNote   = isMondayDelay ? ' (휴무 지연발송)' : '';
  sheet.appendRow([dateStr,BRANCH,gcUse,gcDone,gcIng,total,target,gcOrder,dc,mc,extras.join(', '),holidayNote+delayNote]);
}

function logStockToSheet(dateStr, gc, dc, mc, bs, extras) {
  const ss    = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  const sheet = ss.getSheetByName(CONFIG.SHEET_STOCK) || ss.insertSheet(CONFIG.SHEET_STOCK);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(['날짜','지점','곱창 입고','대창 입고','막창 입고','박스 입고','기타']);
  }
  // 26-11-01 H 상태 · I 보낸 시각 (백석과 같음) — 손익은 A~H 를 읽음
  sheet.appendRow([dateStr,BRANCH,gc,dc,mc,bs,extras.join(', '),'',Utilities.formatDate(new Date(), 'Asia/Seoul', 'HH시mm분')]);
}

// [v2.0] 식자재 발주 기록
/* 🏠 어제·오늘 발주 (식자재발주_원당 탭) — G칸 「시각」은 26-10-26 부터 (그 전 줄은 시각 없음) */
function 발주기록_() {
  const now = new Date(), biz = getBusinessDate(now), 어제 = new Date(biz); 어제.setDate(어제.getDate() - 1);
  const 오늘키 = formatDate(biz), 어제키 = formatDate(어제), out = { ok: true, today: 오늘키, yesterday: 어제키, 오늘: [], 어제: [] };
  const sheet = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID).getSheetByName(CONFIG.FOOD.SHEET_NAME);
  if (!sheet || sheet.getLastRow() < 2) return out;
  const n = Math.min(400, sheet.getLastRow() - 1), v = sheet.getRange(sheet.getLastRow() - n + 1, 1, n, 9).getValues();   // I칸 「발송실패」
  v.forEach(function (r) {
    const d = (r[0] instanceof Date) ? formatDate(r[0]) : String(r[0]).trim();
    const 칸 = d === 오늘키 ? out.오늘 : d === 어제키 ? out.어제 : null;
    if (!칸 || String(r[1]).trim() !== BRANCH) return;
    const 시 = r[6] instanceof Date ? Utilities.formatDate(r[6], 'Asia/Seoul', 'HH:mm') : String(r[6] || '').trim();
    칸.push({ supplier: String(r[2] || ''), items: String(r[3] || ''), at: 시, fail: String(r[8] || '').indexOf('발송실패') >= 0 });
  });
  return out;
}

/** 🧂 원당 → 백석 요청 중 안 끝난 것 (식자재발주_원당 · 업체 「백석」 · 채널 「앱」 · H칸 「완료」 아님) — 14일 안 */
function 백석요청_() {
  const sh = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID).getSheetByName(CONFIG.FOOD.SHEET_NAME);
  if (!sh || sh.getLastRow() < 2) return { ok: true, items: [] };
  const n = Math.min(300, sh.getLastRow() - 1), 시작 = sh.getLastRow() - n + 1;
  const v = sh.getRange(시작, 1, n, 8).getDisplayValues(), 끝 = new Date(); 끝.setDate(끝.getDate() - 14);
  const 끝글 = formatDate(끝), out = [];
  v.forEach(function (r, i) {
    if (String(r[2]).trim() !== '백석' || String(r[4]).trim() !== '앱') return;   // 26-11-22 부터 앱으로 간 것만 (옛 문자 줄은 안 띄움)
    if (/^완료/.test(String(r[7]).trim()) || String(r[0]) < 끝글) return;
    out.push({ row: 시작 + i, date: String(r[0]), items: String(r[3]), at: String(r[6] || '') });
  });
  return { ok: true, items: out };
}
function 백석요청완료_(data) {
  const row = parseInt(data.row, 10);
  const sh = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID).getSheetByName(CONFIG.FOOD.SHEET_NAME);
  if (!sh || !(row >= 2) || row > sh.getLastRow()) return jsonResponse({ ok: false, message: '줄 없음' });
  if (String(sh.getRange(row, 3).getValue()).trim() !== '백석') return jsonResponse({ ok: false, message: '백석 요청 줄이 아님' });
  if (String(sh.getRange(1, 8).getValue() || '') === '') sh.getRange(1, 8).setValue('상태');
  sh.getRange(row, 8).setValue('완료 ' + Utilities.formatDate(new Date(), 'Asia/Seoul', 'MM/dd HH:mm'));
  return jsonResponse({ ok: true });
}

function logFoodOrderToSheet(dateStr, msgs, delayed) {
  try {
    const ss    = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
    let sheet   = ss.getSheetByName(CONFIG.FOOD.SHEET_NAME);
    if (!sheet) {
      sheet = ss.insertSheet(CONFIG.FOOD.SHEET_NAME);
      sheet.appendRow(['날짜', '지점', '업체', '발주항목', '채널', '즉시/예약']);
      sheet.getRange(1, 1, 1, 6).setFontWeight('bold').setBackground('#ede9fe');
    }
    if (String(sheet.getRange(1, 7).getValue() || '') === '') sheet.getRange(1, 7).setValue('시각');   // 26-10-26 직원앱 홈 「몇 시에」
    const 시각 = Utilities.formatDate(new Date(), 'Asia/Seoul', 'HH:mm');
    const 줄 = {};
    msgs.forEach(function(m) {
      sheet.appendRow([
        dateStr, BRANCH, m.supplier,
        (m.items ? m.items.join(', ') : m.body), m.channel,
        delayed ? '예약(화20:30)' : '즉시', 시각,
      ]);
      줄[m.supplier] = sheet.getLastRow();
    });
    return 줄;
  } catch (err) {
    console.log('식자재 시트 기록 오류: ' + err.message);
    return {};
  }
}

/* 📵 26-12-14 문자가 실패한 발주 줄 — I칸 「발송실패」 (지우지 않음)
   사장님 「주류 주문시 손익계산서에 자동 반영 … 전송 실패하더라도 데이터에 쌓이지 않나?」 → 쌓였음 (12/13 410,900)
   손익 syncLiquorCosts 가 I칸 「발송실패」 줄은 원가에서 뺌 · 다시 보내 성공하면 새 줄이 생겨 그것만 잡힘 */
function 발송실패표시_(줄번호) {
  try {
    if (!줄번호) return;
    const sh = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID).getSheetByName(CONFIG.FOOD.SHEET_NAME);
    if (String(sh.getRange(1, 9).getValue() || '') === '') sh.getRange(1, 9).setValue('발송');
    sh.getRange(줄번호, 9).setValue('발송실패');
  } catch (e) { console.log('발송실패 표시 못 함: ' + e.message); }
}

/* 🧹 12/13·12/14 원당 주류 — 문자 길이(100바이트) 때문에 업체에 안 간 두 줄 표시 (한 번만 · 범위 못 박음)
   _미리보기 = 읽기만 · _적용 = I칸에 「발송실패」 (이미 적혀 있으면 그대로) */
function 주류실패_찾기_() {
  const sh = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID).getSheetByName(CONFIG.FOOD.SHEET_NAME);
  const v = sh.getDataRange().getValues(), out = [];
  for (let i = 1; i < v.length; i++) {
    const d = String(v[i][0]), 내용 = String(v[i][3]);
    if (!/^26\.12\.1[34]/.test(d) || String(v[i][2]).trim() !== '주류') continue;   // 🔴 12/13·12/14 주류만
    if (내용.replace(/\s+/g, '') !== '참이슬후래쉬3,처음처럼1,새로1,진로1,카스5,테라1,켈리1,복분자1') continue;
    out.push({ 줄: i + 1, 날짜: d, 시각: String(v[i][6] || ''), 내용: 내용, 지금: String(v[i][8] || '') });
  }
  return out;
}
function 주류실패_미리보기() { const r = 주류실패_찾기_(); console.log(JSON.stringify(r)); return r; }
function 주류실패_적용() {
  const r = 주류실패_찾기_().filter(function (x) { return x.지금 !== '발송실패'; });
  r.forEach(function (x) { 발송실패표시_(x.줄); });
  return r;
}


// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  ⑪ 테스트 함수
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

// ★ 코드 교체 후 가장 먼저 실행 — 스크립트 속성에 키가 들어있는지 확인
function checkSolapiKeys() {
  const k = CONFIG.SOLAPI_API_KEY;
  const s = CONFIG.SOLAPI_API_SECRET;
  console.log('SOLAPI_API_KEY    : ' + (k ? '설정됨 (' + k.length + '자, 앞4자 ' + k.slice(0, 4) + ')' : '❌ 비어있음'));
  console.log('SOLAPI_API_SECRET : ' + (s ? '설정됨 (' + s.length + '자)' : '❌ 비어있음'));
  if (!k || !s) {
    console.log('\n👉 프로젝트 설정(⚙️) → 맨 아래 스크립트 속성 → 스크립트 속성 추가');
    console.log('   SOLAPI_API_KEY / SOLAPI_API_SECRET 두 개를 등록하세요.');
    return;
  }
  console.log('\n✅ 키 정상. testFailureAlert() 로 실패 알림도 확인해 보세요.');
}

// ★ 실패 알림이 실제로 오는지 테스트 (메일 1통 + 발송실패 시트 1줄)
function testFailureAlert() {
  alertFailure('테스트 알림', '곱창 2개 / 대창 1개 (테스트)', '이건 테스트입니다 — 무시하세요');
  console.log('→ ' + CONFIG.OWNER_EMAIL + ' 메일함과 「발송실패」 시트를 확인하세요.');
}

// 기존 — 카카오 알림톡 테스트
function testAlimtalk() {
  sendAlimtalk(CONFIG.OWNER_NUMBER, CONFIG.KAKAO.TEMPLATES.ORDER_REPORT, {
    '날짜'     : '26.04.26(토)',
    '쓰는것'   : '1.5',
    '연육완료' : '0.5',
    '연육중'   : '0.5',
    '목표'     : '3',
    '발주요약' : '곱창 2개 / 대창 1개',
  });
}

// 기존 — 예약 발주 테스트
function testMondayDelayOrder() {
  const props = PropertiesService.getScriptProperties();
  props.setProperty('PENDING_MONDAY_ORDER', JSON.stringify({
    dateStr      : formatDate(new Date()),
    orderSummary : '곱창 2개 (테스트)',
  }));
  console.log('테스트 예약 저장 완료 → sendPendingMondayOrder() 실행하여 확인');
}

// [v2.1] 휴무일 판정 테스트
function testIsClosedDay() {
  const d = new Date();
  console.log('오늘: ' + formatDate(d) + ' / 우리휴무:' + isOurClosedDay(d) + ' 고기업체휴무:' + isMeatVendorClosed(d));
  const t = new Date(d);
  t.setDate(d.getDate() + 1);
  console.log('내일: ' + formatDate(t) + ' / 우리휴무:' + isOurClosedDay(t) + ' 고기업체휴무:' + isMeatVendorClosed(t));
}

// [v2.0] 식자재 SMS 발송 테스트 (사장님 번호로)
function testFoodSms() {
  const r = sendSms(
    CONFIG.OWNER_NUMBER,
    '[테스트] 원당점 식자재발주\n미락: 양파 2, 부추 1\n네이버: 들기름, 쌀'
  );
  console.log('식자재 SMS 테스트 결과: ' + JSON.stringify(r));
}

// [v2.0] 식자재 화요일 예약 발송 시뮬레이션
function testFoodDelayOrder() {
  savePendingFoodOrder([
    { supplier:'콩나물', items:['콩나물 1'],       body:'[' + BRANCH + ' 발주 테스트]\n콩나물 1', channel:'SMS', phone:'' },
    { supplier:'음료수', items:['콜라 1'],         body:'[' + BRANCH + ' 발주 테스트]\n콜라 1',   channel:'SMS', phone:'' },
  ], formatDate(new Date()));
  console.log('식자재 예약 저장 완료 → sendPendingFoodOrder() 수동 실행으로 발송 테스트 가능');
}

// [v2.0] 예약 저장 내용 확인
function checkPendingFoodOrder() {
  const raw = PropertiesService.getScriptProperties().getProperty('PENDING_FOOD_ORDER');
  console.log(raw ? '저장된 식자재 발주: ' + raw : '저장된 식자재 발주 없음');
}


// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  ⑫ 유틸
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function buildFoodOwnerSummary(msgs) {
  return msgs.map(function(m) {
    return m.supplier + ': ' + (m.items ? m.items.join(', ') : m.body);
  }).join('\n');
}

// [v2.0] 바이트 길이 계산 (SMS 한글 90바이트 기준)
function getByteLen(str) {
  let n = 0;
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i);
    n += c <= 0x7F ? 1 : c <= 0x7FF ? 2 : 3;
  }
  return n;
}

function computeHmac(secret, data) {
  const hash = Utilities.computeHmacSha256Signature(
    Utilities.newBlob(data).getBytes(),
    Utilities.newBlob(secret).getBytes()
  );
  return hash.map(function(b) { return ('0' + (b & 0xff).toString(16)).slice(-2); }).join('');
}

function formatDate(d) {
  const days = ['일','월','화','수','목','금','토'];
  return String(d.getFullYear()).slice(2) + '.' +
    String(d.getMonth()+1).padStart(2,'0') + '.' +
    String(d.getDate()).padStart(2,'0') + '(' + days[d.getDay()] + ')';
}

function pad(val, len) {
  let s = String(val);
  while (s.length < len) s = ' ' + s;
  return s;
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}


// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  📦 원당데이터_이동 — 섞여 있던 원당 기록을 _원당 탭으로 옮긴다
//
//  2026-09-20. 사장님 요청.
//    「원당과 백석 시트 탭 구분 없이 둘 다 하나로 데이터가 쌓이는데
//      추후에 파악하기가 귀찮아. 탭을 나눠서 쌓이게끔 해줘」
//
//  ── 무엇을 하나 ──────────────────────────────────────────
//    발주기록    →  발주기록_원당
//    입고기록    →  입고기록_원당
//    식자재발주  →  식자재발주_원당
//    발송실패    →  발송실패_원당
//
//    각 탭의 B열(지점)이 '원당점' 인 줄만 옮깁니다.
//    ⚠️ 백석 줄은 손도 안 댑니다.
//
//  ── 안전장치 ────────────────────────────────────────────
//    ① 먼저 새 탭에 복사하고, 복사가 끝난 뒤에 원래 줄을 지웁니다.
//       중간에 끊겨도 데이터가 사라지지 않습니다 (중복될 뿐).
//    ② 새 탭이 없으면 헤더까지 만들어 둡니다.
//    ③ 미리보기가 먼저입니다.
//
//  ⚠️ 한 번 적용한 뒤에 또 돌리면 「옮길 것 없음」이 나와야 정상입니다.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

var 이동표_ = [
  { 원래: '발주기록',   새것: '발주기록_원당',   지점열: 2 },
  { 원래: '입고기록',   새것: '입고기록_원당',   지점열: 2 },
  { 원래: '식자재발주', 새것: '식자재발주_원당', 지점열: 2 },
  { 원래: '발송실패',   새것: '발송실패_원당',   지점열: 2 },
];

function 원당데이터_이동_미리보기() { 원당데이터_이동_(true); }
function 원당데이터_이동_적용()     { 원당데이터_이동_(false); }

function 원당데이터_이동_(dryRun) {
  var ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);

  Logger.log('\n ════════ 원당 기록을 _원당 탭으로 ════════\n');

  var 총옮김 = 0;

  이동표_.forEach(function (규칙) {
    var 원 = ss.getSheetByName(규칙.원래);
    if (!원) { Logger.log('   ' + 규칙.원래 + '  (탭이 없습니다 — 건너뜀)'); return; }
    if (원.getLastRow() < 2) { Logger.log('   ' + 규칙.원래 + '  (비어 있음)'); return; }

    var 폭 = 원.getLastColumn();
    var 값 = 원.getRange(1, 1, 원.getLastRow(), 폭).getValues();
    var 헤더 = 값[0];

    var 옮길줄 = [], 옮길행 = [];
    for (var i = 1; i < 값.length; i++) {
      var 지점 = String(값[i][규칙.지점열 - 1] || '').trim();
      if (지점 !== '원당점') continue;
      옮길줄.push(값[i]);
      옮길행.push(i + 1);
    }

    Logger.log('   ' + (규칙.원래 + '            ').slice(0, 12) +
               '전체 ' + (값.length - 1) + '줄 중 원당 ' + 옮길줄.length + '줄  →  ' + 규칙.새것);

    if (!옮길줄.length) return;

    // 샘플 세 줄
    옮길줄.slice(0, 3).forEach(function (r) {
      Logger.log('      ' + r.slice(0, 4).map(function (c) { return String(c).slice(0, 14); }).join(' · '));
    });
    if (옮길줄.length > 3) Logger.log('      … 그 외 ' + (옮길줄.length - 3) + '줄');

    총옮김 += 옮길줄.length;
    if (dryRun) return;

    // ── ① 새 탭에 먼저 복사 ──
    var 새 = ss.getSheetByName(규칙.새것);
    if (!새) {
      새 = ss.insertSheet(규칙.새것);
      새.appendRow(헤더);
      새.getRange(1, 1, 1, 헤더.length).setFontWeight('bold').setBackground('#e0e7ff');
    }
    새.getRange(새.getLastRow() + 1, 1, 옮길줄.length, 폭).setValues(옮길줄);
    SpreadsheetApp.flush();          // ⚠️ 복사가 끝난 걸 확인하고 나서 지웁니다

    // ── ② 원래 줄 삭제 (아래에서 위로) ──
    옮길행.sort(function (a, b) { return b - a; })
          .forEach(function (row) { 원.deleteRow(row); });

    Logger.log('      ✅ 옮기고 원래 줄을 지웠습니다');
  });

  Logger.log('\n   ──────────────────────────────');
  Logger.log('   옮길 것 ' + 총옮김 + '줄');
  Logger.log('   ⚠️ 백석 줄은 하나도 안 건드립니다.');

  if (dryRun) {
    Logger.log('\n   ※ 미리보기입니다. 원당데이터_이동_적용() 을 실행하세요.');
  } else {
    Logger.log('\n   ✅ 끝났습니다. 다시 돌리면 「0줄」이 나와야 정상입니다.');
  }
}
