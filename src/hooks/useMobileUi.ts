import { useEffect, useState } from 'react';
import { UiLayoutMode } from '../types/kbo';

const MOBILE_BREAKPOINT_QUERY = '(max-width: 1023px)';

function getInitialNarrow(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia(MOBILE_BREAKPOINT_QUERY).matches;
}

export interface MobileUiState {
  /** 모바일 전용 UI 활성화 여부 (자동 모드에서는 <1024px, 모바일 강제 모드에서는 항상 true) */
  isMobileUi: boolean;
  /** 실제 브라우저 뷰포트가 1024px 미만인지 여부 */
  isNarrowViewport: boolean;
  /** 데스크톱 넓은 화면에서 모바일 UI 미리보기/강제 모드로 실행 중인지 여부 */
  isSimulatedMobileFrame: boolean;
  uiMode: UiLayoutMode;
}

export function useMobileUi(uiMode: UiLayoutMode = 'auto'): MobileUiState {
  const [isNarrowViewport, setIsNarrowViewport] = useState<boolean>(getInitialNarrow);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia(MOBILE_BREAKPOINT_QUERY);
    const update = () => setIsNarrowViewport(mq.matches);
    update();
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', update);
      return () => mq.removeEventListener('change', update);
    }
    mq.addListener(update);
    return () => mq.removeListener(update);
  }, []);

  const isMobileUi =
    uiMode === 'mobile' ? true : uiMode === 'desktop' ? false : isNarrowViewport;
  const isSimulatedMobileFrame = uiMode === 'mobile' && !isNarrowViewport;

  return {
    isMobileUi,
    isNarrowViewport,
    isSimulatedMobileFrame,
    uiMode,
  };
}
