export const useIsPWA = (): boolean => {
  const isStandalone = window.matchMedia("(display-mode: standalone)").matches;
  const isIOS = (window.navigator as any).standalone === true;
  return isStandalone || isIOS;
};
