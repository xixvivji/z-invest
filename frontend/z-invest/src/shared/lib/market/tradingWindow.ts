const KST_OFFSET_MS = 9 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export function getKstNow(date = new Date()) {
  const utcTime = date.getTime() + date.getTimezoneOffset() * 60 * 1000;
  return new Date(utcTime + KST_OFFSET_MS);
}

export function isKoreanStockTradingTime(date = new Date()) {
  const kstNow = getKstNow(date);
  const day = kstNow.getDay();
  if (day === 0 || day === 6) {
    return false;
  }

  const minutes = kstNow.getHours() * 60 + kstNow.getMinutes();
  return minutes >= 8 * 60 && minutes < 20 * 60;
}

export function getKoreanStockTradingWindowMessage() {
  return "주식 주문은 한국시간 기준 평일 08:00부터 20:00까지만 가능합니다.";
}

export function getNextKoreanTradingWindowLabel(date = new Date()) {
  const kstNow = getKstNow(date);
  const next = new Date(kstNow.getTime());

  const moveToNextWeekday = () => {
    do {
      next.setTime(next.getTime() + DAY_MS);
    } while (next.getDay() === 0 || next.getDay() === 6);
    next.setHours(8, 0, 0, 0);
  };

  if (isKoreanStockTradingTime(date)) {
    return "지금 주문 가능합니다.";
  }

  const day = next.getDay();
  const minutes = next.getHours() * 60 + next.getMinutes();

  if (day === 0 || day === 6) {
    moveToNextWeekday();
  } else if (minutes < 8 * 60) {
    next.setHours(8, 0, 0, 0);
  } else {
    moveToNextWeekday();
  }

  return `다음 주문 가능 시간: ${next.getMonth() + 1}/${next.getDate()} ${String(
    next.getHours(),
  ).padStart(2, "0")}:${String(next.getMinutes()).padStart(2, "0")} (KST)`;
}
