'use client';

import { useState, useEffect, useActionState, useRef } from 'react';
import { trackGoogleConversion, trackQuoteEvent } from '@/lib/analytics/google';
import { useFormStatus } from 'react-dom';
import TurnstileWidget from '@/components/inquiry/TurnstileWidget';
import { trackNaverConversion, trackNaverEvent } from '@/lib/analytics/naver';
import { getUtm } from '@/lib/analytics/utm';
import DatePickerField from './DatePickerField';
import { QUICK_QUOTE_MENUS, QUICK_QUOTE_MEALS } from '@/lib/quick-quote/constants';
import { CONTACT } from '@/lib/constants';
import { createQuickQuoteAction, type QuickQuoteFormState } from './quick-quote-action';

const INITIAL: QuickQuoteFormState = { ok: false };

// TDS 선택 카드: 회색 배경, 고르면 연한 브랜드 배경과 테두리, 오른쪽 체크.
const CHOICE_CLASS =
  'choice-option flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl bg-surface-2 px-4 py-3 text-base font-semibold text-fg transition-colors has-checked:bg-brand-soft has-checked:text-brand-hover has-checked:ring-[1.5px] has-checked:ring-brand-line has-focus-visible:ring-2 has-focus-visible:ring-focus';
const MISSING_CLASS = '-m-2 rounded-2xl bg-error-soft p-2 ring-[1.5px] ring-error';

function ChoiceMark() {
  return (
    <span
      aria-hidden="true"
      className="border-border-strong peer-checked:bg-brand ml-auto grid size-6 shrink-0 place-items-center rounded-full border bg-white text-transparent transition-colors peer-checked:border-transparent peer-checked:text-white"
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M5 12.5 10 17.5 19 7.5"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className="press bg-brand active:bg-brand-hover mt-1 flex h-14 items-center justify-center gap-2 rounded-2xl text-[1.0625rem] font-bold text-white disabled:opacity-80"
    >
      {pending && <span className="quote-spinner" aria-hidden="true" />}
      {pending ? '요청 중' : '견적 요청하기'}
    </button>
  );
}

interface Props {
  siteKey: string;
  initialMenu?: string;
}

export default function QuickQuoteForm({ siteKey, initialMenu }: Props) {
  const [state, formAction] = useActionState(createQuickQuoteAction, INITIAL);
  const [token, setToken] = useState('');
  const [menus, setMenus] = useState<string[]>(
    initialMenu && QUICK_QUOTE_MENUS.some((menu) => menu === initialMenu) ? [initialMenu] : [],
  );
  const [meal, setMeal] = useState('');
  const [dateMissing, setDateMissing] = useState(false);
  // 필수 선택(메뉴, 식사)을 빠뜨리고 제출하면 해당 칸을 빨갛게 표시한다.
  const [mealMissing, setMealMissing] = useState(false);
  const [menusMissing, setMenusMissing] = useState(false);
  const reportedSuccess = useRef(false);
  const [verifyFailed, setVerifyFailed] = useState(false);
  // 보안 확인 토큰이 오기 전에 제출을 누른 경우, 토큰이 오면 자동으로 다시 제출한다.
  const [waitingToken, setWaitingToken] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLParagraphElement>(null);
  const v = state.values ?? {};

  // 서버가 접수를 확인한 뒤에만 완료 화면이 나온다. 화면 읽기 프로그램이 바로 읽도록 제목에 초점을 옮긴다.
  useEffect(() => {
    if (state.ok) successRef.current?.focus({ preventScroll: true });
  }, [state.ok]);

  useEffect(() => {
    if (!waitingToken) return;
    if (token) {
      setWaitingToken(false);
      formRef.current?.requestSubmit();
      return;
    }
    // 30초 안에 보안 확인이 끝나지 않으면 전화·문자 안내로 넘긴다(확인 칸을 눌러야 하는 경우를 감안).
    const timer = setTimeout(() => {
      setWaitingToken(false);
      setVerifyFailed(true);
      trackQuoteEvent('quote_submit_error', 'verify');
    }, 30000);
    return () => clearTimeout(timer);
  }, [waitingToken, token]);

  useEffect(() => {
    if (state.ok && !reportedSuccess.current) {
      reportedSuccess.current = true;
      trackGoogleConversion('generate_lead');
      trackNaverEvent({ event: 'quick_quote_success', ...getUtm() });
      trackNaverConversion('lead');
    }
  }, [state.ok]);

  // 서버에서 막힌 경우 이유를 기록한다 (입력 오류 칸 이름, 보안 확인, 한도).
  useEffect(() => {
    if (!state.ok && state.errorReason) {
      trackQuoteEvent(
        'quote_submit_error',
        state.errorReason,
        state.fieldErrors ? Object.keys(state.fieldErrors).join(',') : undefined,
      );
    }
  }, [state]);

  if (state.ok) {
    return (
      <div
        className="border-border text-fg rounded-3xl border bg-white p-6"
        role="status"
        aria-live="polite"
      >
        <svg
          className="quote-success-mark"
          width="64"
          height="64"
          viewBox="0 0 64 64"
          aria-hidden="true"
        >
          <circle className="halo" cx="32" cy="32" r="26" fill="#f5ad9c" />
          <circle className="disc" cx="32" cy="32" r="24" fill="var(--color-brand)" />
          <path
            d="M21 32.5 28.5 40 43.5 25"
            pathLength={1}
            fill="none"
            stroke="#fff"
            strokeWidth={5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <div className="fade-up mt-3">
          <p ref={successRef} tabIndex={-1} className="mb-1 text-lg font-bold outline-none">
            견적 요청을 접수했어요
          </p>
          <p className="text-fg-soft text-[0.9375rem] leading-relaxed">
            행사 정보를 확인한 후 010-7332-4199에서 연락드리겠습니다.
          </p>
        </div>
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      action={formAction}
      onSubmit={(event) => {
        const form = event.currentTarget;
        // 날짜 칸은 버튼(id)과 숨은 입력(name)이 같은 이름이라 FormData로 실제 값을 읽는다.
        const dateValue = new FormData(form).get('eventDate');
        if (!dateValue) {
          event.preventDefault();
          setDateMissing(true);
          trackQuoteEvent('quote_submit_error', 'field', 'eventDate');
          return;
        }
        setDateMissing(false);
        if (siteKey && !token && !verifyFailed) {
          // 보안 확인이 아직 끝나지 않았다. 토큰이 오면 위 effect가 다시 제출한다.
          event.preventDefault();
          setWaitingToken(true);
          return;
        }
        trackQuoteEvent('quote_submit');
        trackNaverEvent({ event: 'quick_quote_submit', ...getUtm() });
      }}
      onInvalidCapture={(event) => {
        // 브라우저 기본 검사(필수 칸 비움 등)에 걸린 경우도 기록한다. 칸 이름만 보낸다.
        const name = (event.target as HTMLInputElement).name;
        trackQuoteEvent('quote_submit_error', 'field', name || undefined);
        if (name === 'meal' || name === 'menus') {
          if (name === 'meal') setMealMissing(true);
          else setMenusMissing(true);
          (event.target as HTMLElement)
            .closest('fieldset')
            ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }}
      aria-label="빠른 견적 요청"
      className="border-border text-fg flex flex-col gap-5 rounded-3xl border bg-white p-5 sm:p-8"
    >
      <div>
        <p className="mb-1 text-[1.375rem] leading-snug font-bold tracking-[-0.03em]">
          우리 행사에 맞는 견적 받기
        </p>
        <p className="text-fg-muted text-[0.9375rem]">
          메뉴, 인원, 날짜, 지역을 알려주시면 확인 후 연락드립니다.
        </p>
      </div>

      <ContactAlternatives />

      <fieldset
        className={`min-w-0 ${menusMissing && menus.length === 0 ? MISSING_CLASS : ''}`}
      >
        <legend className="float-left mb-2.5 flex w-full items-baseline justify-between gap-2 text-base font-bold">
          <span>어떤 바베큐를 원하시나요?</span>
          <span className="text-fg-muted text-[0.8125rem] font-medium">필수 · 여러 개 선택</span>
        </legend>
        <div className="clear-both grid grid-cols-1 gap-2 sm:grid-cols-3">
          {QUICK_QUOTE_MENUS.map((menu, index) => (
            <label key={menu} className={CHOICE_CLASS}>
              <input
                type="checkbox"
                name="menus"
                value={menu}
                checked={menus.includes(menu)}
                required={index === 0 && menus.length === 0}
                onChange={(event) => {
                  const checked = event.target.checked;
                  if (checked) setMenusMissing(false);
                  setMenus((current) =>
                    QUICK_QUOTE_MENUS.filter((item) =>
                      item === menu ? checked : current.includes(item),
                    ),
                  );
                }}
                aria-invalid={!!state.fieldErrors?.menus}
                aria-describedby={state.fieldErrors?.menus ? 'quote-menus-error' : undefined}
                className="peer sr-only"
              />
              <span className="order-first">{menu}</span>
              <ChoiceMark />
            </label>
          ))}
        </div>
        {(state.fieldErrors?.menus || (menusMissing && menus.length === 0)) && (
          <p id="quote-menus-error" role="alert" className="field-error">
            {state.fieldErrors?.menus?.[0] ?? '원하시는 바베큐를 하나 이상 골라 주세요.'}
          </p>
        )}
      </fieldset>

      <fieldset
        className={`min-w-0 ${mealMissing && !meal ? MISSING_CLASS : ''}`}
      >
        <legend className="float-left mb-2.5 flex w-full items-baseline justify-between gap-2 text-base font-bold">
          <span>식사도 함께 준비해 드릴까요?</span>
          <span className="text-fg-muted text-[0.8125rem] font-medium">필수</span>
        </legend>
        <div className="clear-both grid grid-cols-2 gap-2">
          {QUICK_QUOTE_MEALS.map((option, index) => (
            <label key={option} className={`${CHOICE_CLASS} justify-center text-center`}>
              <input
                type="radio"
                name="meal"
                value={option}
                required
                checked={meal === option}
                onChange={() => {
                  setMeal(option);
                  setMealMissing(false);
                }}
                className="peer sr-only"
                aria-describedby={state.fieldErrors?.meal ? 'quote-meal-error' : undefined}
              />
              <span>{index === 0 ? '네, 식사 포함' : '아니요, 미포함'}</span>
            </label>
          ))}
        </div>
        {(state.fieldErrors?.meal || (mealMissing && !meal)) && (
          <p id="quote-meal-error" role="alert" className="field-error">
            {state.fieldErrors?.meal?.[0] ?? '식사 포함 여부를 골라 주세요.'}
          </p>
        )}
      </fieldset>

      <div className="border-border grid grid-cols-2 gap-3 border-t pt-5">
        <Field
          label="인원"
          name="headcount"
          type="number"
          inputMode="numeric"
          placeholder="예) 40"
          min={1}
          max={1000}
          defaultValue={v.headcount}
          error={state.fieldErrors?.headcount}
          required
        />
        <Field
          label="연락처"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="01012345678"
          defaultValue={v.phone}
          error={state.fieldErrors?.phone}
          required
        />
      </div>

      <div>
        <div className="text-fg-soft mb-1.5 flex justify-between text-[0.9375rem] font-semibold">
          <span>희망 날짜</span>
          <span className="text-fg-muted text-[0.8125rem] font-medium">필수</span>
        </div>
        <DatePickerField
          label=""
          name="eventDate"
          required
          defaultValue={v.eventDate}
          error={
            state.fieldErrors?.eventDate ?? (dateMissing ? ['희망 날짜를 골라주세요'] : undefined)
          }
        />
      </div>

      <Field
        label="지역"
        name="location"
        placeholder="예) 경기 안산, 대부도"
        defaultValue={v.location}
        error={state.fieldErrors?.location}
        required
      />

      <Field
        label="이메일"
        name="email"
        type="email"
        placeholder="example@naver.com"
        defaultValue={v.email}
        error={state.fieldErrors?.email}
      />

      <label className="text-fg-soft flex items-start gap-2.5 text-sm">
        <input
          type="checkbox"
          name="privacyConsent"
          value="on"
          required
          className="accent-brand mt-0.5 size-5 shrink-0"
        />
        <span>
          개인정보 수집·이용 동의 (필수){' '}
          <a href="/privacy" target="_blank" className="text-brand underline underline-offset-2">
            개인정보처리방침 보기
          </a>
        </span>
      </label>
      {state.fieldErrors?.privacyConsent && (
        <p className="field-error">{state.fieldErrors.privacyConsent[0]}</p>
      )}

      <input type="hidden" name="turnstileToken" value={token} />
      <TurnstileWidget
        siteKey={siteKey}
        lazy
        onToken={(value) => {
          setToken(value);
          if (value) setVerifyFailed(false);
        }}
        onError={() => {
          setWaitingToken(false);
          setVerifyFailed(true);
          trackQuoteEvent('quote_submit_error', 'verify');
        }}
      />
      {waitingToken && !verifyFailed && (
        <p className="text-fg-soft text-sm" aria-live="polite">
          보안 확인 중입니다. 확인 칸이 나타나면 눌러 주세요. 끝나면 자동으로 접수됩니다.
        </p>
      )}
      {verifyFailed && (
        <ContactAlternatives message="보안 확인이 원활하지 않습니다. 전화나 문자로 바로 문의해 주세요." />
      )}

      {state.message && !state.ok && (
        <p className="fade-in field-error" aria-live="polite">
          {state.message}
        </p>
      )}
      {state.message && !state.ok && !state.fieldErrors && !verifyFailed && (
        <ContactAlternatives message="접수가 어려우면 전화나 문자로 바로 문의해 주세요." />
      )}

      <SubmitButton />
      <p className="text-fg-muted -mt-2 text-center text-sm">
        메뉴와 인원을 확인한 후 견적을 안내해 드립니다.
      </p>
    </form>
  );
}

function ContactAlternatives({ message }: { message?: string }) {
  return (
    <div className="bg-surface-2 rounded-2xl p-4">
      <p className="text-fg mb-3 text-[0.9375rem] font-semibold">
        {message ?? '전화나 문자가 더 편하신가요? 바로 상담해 드립니다.'}
      </p>
      <div className="clear-both grid grid-cols-2 gap-2">
        <a
          href={CONTACT.phoneTel}
          className="press bg-brand flex min-h-12 flex-col items-center justify-center rounded-xl px-3 py-1.5 text-[0.9375rem] font-bold text-white"
        >
          <span>전화 상담</span>
          <span className="text-xs font-semibold whitespace-nowrap">
            {CONTACT.phone}
          </span>
        </a>
        <a
          href={CONTACT.smsHref}
          className="press text-fg-soft ring-border flex min-h-12 items-center justify-center rounded-xl bg-white px-3 text-[0.9375rem] font-bold ring-1"
        >
          문자로 문의하기
        </a>
      </div>
    </div>
  );
}

function Field({
  label,
  name,
  type = 'text',
  required,
  placeholder,
  error,
  inputMode,
  min,
  max,
  defaultValue,
  autoComplete,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
  error?: string[];
  inputMode?: 'numeric' | 'text' | 'tel';
  min?: number;
  max?: number;
  defaultValue?: string;
  autoComplete?: string;
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="text-fg-soft mb-1.5 flex justify-between text-[0.9375rem] font-semibold"
      >
        <span>{label}</span>
        <span className="text-fg-muted text-[0.8125rem] font-medium">
          {required ? '필수' : '선택'}
        </span>
      </label>
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        inputMode={inputMode}
        min={min}
        max={max}
        defaultValue={defaultValue}
        autoComplete={autoComplete}
        aria-invalid={!!error}
        className="bg-surface-2 text-fg placeholder:text-fg-muted focus:ring-brand-line aria-invalid:ring-error h-12 w-full [appearance:textfield] rounded-xl px-4 text-base transition-colors outline-none focus:bg-white focus:ring-2 aria-invalid:ring-[1.5px] [&::-webkit-inner-spin-button]:m-0 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:m-0 [&::-webkit-outer-spin-button]:appearance-none"
      />
      {error && <p className="field-error">{error[0]}</p>}
    </div>
  );
}
