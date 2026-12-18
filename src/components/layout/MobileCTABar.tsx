'use client';

import Link from 'next/link';
import { CONTACT } from '@/lib/constants';
import { trackNaverEvent } from '@/lib/analytics/naver';
import { getUtm } from '@/lib/analytics/utm';

/** 모바일 하단 고정 버튼 (TDS 하단 CTA 2버튼: 보조 전화 상담 + 주요 견적 요청). */
export default function MobileCTABar() {
  return (
    <nav
      aria-label="빠른 연락"
      className="border-border fixed right-0 bottom-0 left-0 z-50 grid grid-cols-[1fr_1.7fr] gap-2.5 border-t bg-white/95 px-4 pt-2.5 backdrop-blur md:hidden"
      style={{ paddingBottom: 'calc(10px + env(safe-area-inset-bottom))' }}
    >
      <a
        href={CONTACT.phoneTel}
        aria-label={`전화 상담: ${CONTACT.phone}`}
        onClick={() => trackNaverEvent({ event: 'phone_click', ...getUtm() })}
        className="press bg-surface-2 text-fg-soft active:bg-surface-3 flex h-[52px] items-center justify-center gap-1.5 rounded-2xl text-base font-semibold"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.72 13a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.63 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
        </svg>
        전화 상담
      </a>
      <Link
        href="/inquiry#quote"
        aria-label="견적 요청 폼으로 이동"
        onClick={() => trackNaverEvent({ event: 'quote_cta_click', ...getUtm() })}
        className="press bg-brand active:bg-brand-hover flex h-[52px] items-center justify-center rounded-2xl text-[1.0625rem] font-bold text-white"
      >
        견적 요청하기
      </Link>
    </nav>
  );
}
