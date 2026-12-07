import type { QuickQuoteInput } from './schema';

export interface QuickQuoteTitleInput {
  headcount: number;
  eventDate: string;
  location: string;
}

export interface QuickQuoteContentInput extends QuickQuoteTitleInput {
  menus: QuickQuoteInput['menus'];
  meal: QuickQuoteInput['meal'];
  phone: string;
  email?: string;
}

const TITLE_MAX = 200;

function shortDate(eventDate: string): string {
  const [, month, day] = eventDate.split('-');
  return `${Number(month)}/${Number(day)}`;
}

export function buildQuickQuoteTitle(input: QuickQuoteTitleInput): string {
  const prefix = `[빠른 견적] ${input.headcount}명 · ${shortDate(input.eventDate)} · `;
  const room = TITLE_MAX - prefix.length;
  const loc = input.location.trim().slice(0, Math.max(0, room));
  return prefix + loc;
}

/**
 * 공개 게시판 목록용 빠른 견적 제목. 손님이 적은 지역(주소)은 빼고 인원과 날짜만 남긴다.
 * 예: '[빠른 견적] 41명 · 12/11 · 충남 태안군 …' -> '[빠른 견적] 41명 · 12/11'
 * 저장된 제목은 그대로 두고(관리자 화면·알림 메일에서 사용) 화면에 보일 때만 줄인다.
 */
export function publicQuickQuoteTitle(title: string): string {
  const parts = title.split(' · ');
  return parts.length > 2 ? parts.slice(0, 2).join(' · ') : title;
}

export function buildQuickQuoteContent(input: QuickQuoteContentInput): string {
  const lines = [
    `선택 메뉴: ${input.menus.join(' + ')}`,
    `식사 여부: ${input.meal}`,
    `인원: ${input.headcount}명`,
    `희망 날짜: ${input.eventDate}`,
    `출장 장소: ${input.location.trim()}`,
    `연락처: ${input.phone}`,
  ];
  if (input.email) lines.push(`이메일: ${input.email}`);
  return lines.join('\n');
}
