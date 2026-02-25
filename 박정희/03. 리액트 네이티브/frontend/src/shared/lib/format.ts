export function formatKRW(value: number): string {
  return `${new Intl.NumberFormat('ko-KR').format(value)}\uC6D0`;
}
