# 한라산출장바베큐

출장 바베큐 케이터링 공식 홈페이지 **https://한라산출장바베큐.kr** (punycode: `xn--oi2b40g9l97kpyk0jjr0ee5l.kr`)

> 이 README는 다른 컴퓨터에서도 작업을 바로 이어갈 수 있도록 **개발·배포 방법과 현재 운영 설정**을 관리합니다.
> 코드나 외부 서비스 설정을 바꾸면 아래 '운영 현황'을 같은 커밋에서 갱신하세요.

---

## 빠른 시작 (새 컴퓨터)

```bash
git clone https://github.com/hyunbeanohh/hanlasan-bbq.git
cd hanlasan-bbq
corepack enable            # 또는 npm i -g pnpm@10.20.0
pnpm install --frozen-lockfile
cp .dev.vars.example .dev.vars        # 로컬 런타임 비밀값 (실제 값은 별도 보관)
cp .env.local.example .env.local      # 공개 환경변수 (비워 둬도 동작)
pnpm dev                               # http://localhost:3000
```

- Node.js 22, pnpm 10.20.0 (`package.json`의 `packageManager`로 고정)
- 테스트: `pnpm test` (Vitest) / 린트: `pnpm lint`
- 로컬 D1 초기화: `pnpm db:generate`
- Next.js 16.x입니다. 코드 작성 전 `AGENTS.md` 안내대로 `node_modules/next/dist/docs/`를 확인하세요.

## 배포

**GitHub `main`에 push하면 자동 배포됩니다** (Cloudflare Workers Builds, 2026-11-10 연결).

| 항목 | 값 |
|---|---|
| Worker | `hanlasan-bbq` (Cloudflare 계정 ohb4199@gmail.com) |
| 빌드 명령 | `npx --yes pnpm@10.20.0 exec opennextjs-cloudflare build` |
| 배포 명령 | `npx --yes pnpm@10.20.0 exec opennextjs-cloudflare deploy` |
| 빌드 변수 | `TURNSTILE_SITE_KEY`(공개 키, 메인 prerender에 필요), `NODE_VERSION=22` |
| 진행 확인 | Cloudflare 대시보드 > Workers & Pages > hanlasan-bbq > Deployments |
| 롤백 | 같은 화면에서 이전 버전 선택 후 배포 |

- 빌드는 보통 2분 안에 끝납니다. 실패하면 Deployments의 빌드 로그를 확인하세요.
- **PR 미리보기 (2026-11-13)**: `main`이 아닌 브랜치에 push하거나 PR을 만들면 미리보기 빌드가 돌고, `*-hanlasan-bbq.ohb4199.workers.dev` 주소가 생깁니다. 결과는 PR의 Checks와 Cloudflare Deployments에 표시됩니다. 여러 파일을 바꿀 때는 브랜치 + PR로 올리고, 미리보기 주소에서 확인한 뒤 병합하세요.
  - 미리보기 빌드 설정: Settings > Builds > Previews Base (빌드 변수 `NODE_VERSION=22`, `TURNSTILE_SITE_KEY` 운영과 동일)
  - 미리보기에는 D1과 런타임 비밀값이 연결되지 않습니다(Previews Base 바인딩·변수 없음). 그래서 운영 데이터와 분리되고, 대신 `/inquiry` 게시판과 `/admin`은 미리보기에서 500이 납니다. 화면·SEO 확인용으로 쓰세요. 미리보기 주소는 `X-Robots-Tag: noindex`로 검색에서 제외합니다(`src/middleware.ts`).
- 빌드 제외 경로: `README.md`, `AGENTS.md`, `CLAUDE.md`, `docs/**`만 바뀐 커밋은 빌드하지 않습니다. 빌드 캐시 켜짐.
- `wrangler.toml`: `workers_dev = false`(운영 workers.dev 주소 끔), `preview_urls = true`, `[observability]` 로그 저장(대시보드 > Observability에서 오류 확인).
- 자동 배포가 안 될 때 수동 배포(WSL): [docs/windows-cloudflare-deployment.md](docs/windows-cloudflare-deployment.md)
  - `pnpm exec wrangler login` 후 `powershell -ExecutionPolicy Bypass -File scripts/cloudflare-wsl.ps1 -Mode check`, 이어서 `-Mode deploy`
  - Wrangler 로그인은 자주 만료됩니다. `Not logged in`이 나오면 다시 로그인하세요.
- 런타임 비밀값(`PII_KEY`, `SESSION_SECRET`, `RESEND_API_KEY`, `TURNSTILE_SECRET`, `CRON_SECRET` 등)은 Cloudflare Worker 설정에만 있고 저장소에는 없습니다.

## 기술 구성

- Next.js 16 (App Router) + React 19, Tailwind CSS
- Cloudflare Workers + OpenNext 어댑터, D1(문의 저장), Turnstile(스팸 방지), Cron(`0 18 * * *`, 오래된 문의 만료), Resend(문의 알림 메일)
- 관리자 페이지 `/admin/inquiry`는 Cloudflare Access로 보호
- 도메인: `한라산출장바베큐.kr`이 정식. `www`, `출장바베큐.kr`은 `src/middleware.ts`에서 301 리디렉션

### 주요 경로

| 경로 | 내용 |
|---|---|
| `/` | 메인 (빠른 견적 폼 포함) |
| `/company`, `/menu`, `/banquet`, `/gallery` | 회사소개, 메뉴, 잔치 메뉴, 행사 기록 |
| `/menu/tong-dwaeji`, `/menu/tongsamgyeop`, `/menu/haemul` | 메뉴별 검색용 상세 페이지 (인원별 가격, 진행 순서, 최근 행사, FAQ, 구조화 데이터) |
| `/catering` | 기업 행사 출장 바베큐 케이터링 안내 (워크숍, 체육대회, 야유회) |
| `/inquiry` | 견적 폼 + 문의 게시판 목록 (`#quote` 앵커) |
| `/inquiry/new`, `/inquiry/[id]` | 문의 게시판 작성/상세 (비밀번호, 비밀글) |
| `/admin/inquiry` | 관리자 답변 |
| `/api/cron/expire` | 크론 작업 |

### 주요 파일

| 파일 | 역할 |
|---|---|
| `src/lib/constants.ts` | 사이트명, 전화·문자·이메일, 사업장 주소, 영업시간, 블로그 ID |
| `src/app/page.tsx` | 메인 SEO 제목·설명, 섹션 순서(슬라이드, 견적 폼, 행사 기록, 대표 메뉴, FAQ). 대표 메뉴 카드는 메뉴 상세 페이지로 연결 |
| `src/lib/blog/display-title.ts` | 블로그 후기 제목 자동 정리("[태그] ○○에 행사를 다녀왔습니다" -> "○○ 행사"). 슬라이드, 메인 행사 기록, `/gallery`에 적용 |
| `src/components/home/RecentEvents.tsx` | 메인 행사 기록 목록(모바일 가로형 압축 카드) |
| `src/app/layout.tsx` | 공통 메타, 사이트 인증 태그(네이버·구글), 분석 스크립트 |
| `src/components/home/reservation/QuickQuoteForm.tsx` | 빠른 견적 폼 (전화·문자 버튼, 보안 확인 실패 안내). 필수: 메뉴, 식사, 인원, 휴대폰 번호, 희망 날짜, 지역(시/군), 동의. 이메일만 선택. 제출 실패 시 입력값 유지. GA4 `quote_submit`, `quote_submit_error`(error_reason: field, verify, limit) 기록 |
| `src/lib/quick-quote/schema.ts` | 견적 입력 검증. 휴대폰 번호는 하이픈 없이 입력해도 010-0000-0000으로 맞춤 |
| `src/components/inquiry/TurnstileWidget.tsx` | Turnstile (`appearance: interaction-only`) |
| `src/components/layout/MobileCTABar.tsx` | 모바일 하단 고정 바 (전화 상담, 견적 요청하기 2버튼). 네이버 이벤트 `phone_click`, `quote_cta_click` 기록 |
| `src/app/globals.css` | 색·글자 토큰. 강조색은 브랜드 붉은색(`brand` #c73b24) 하나, 나머지는 회색 단계. 오류는 `error`(#8f1d14) + `.field-error`(! 아이콘)로 선택 색과 구분 |
| `src/components/analytics/*`, `src/lib/analytics/*` | GA4, 네이버 전환추적, UTM 저장 |
| `src/components/seo/LocalBusinessJsonLd.tsx` | 업체 구조화 데이터 (지도 연결: `hasMap` 구글 지도, `sameAs` 블로그, 네이버 플레이스, 카카오맵, 구글 지도) |
| `src/data/menu-pages.ts` | 메뉴 상세 페이지 내용(검색 제목·설명, 소개, 메뉴별 FAQ). 가격은 `src/data/menu.ts`에서 가져옴. 새 상세 페이지는 여기에 추가하면 사이트맵·메뉴 카드 링크에 자동 반영 |
| `src/data/faq.ts` | 공통 FAQ (메인, 메뉴 상세, `/catering`이 함께 사용) |
| `src/data/banquet.ts` | 잔치 메뉴(`/banquet`) 반찬 카드. 메뉴는 30인분 기준이라 제목 아래에 한 번만 안내하고, 카드에는 기준이 다른 메뉴(홍어무침 400g)만 `portion`을 적는다. 부대 가격표의 채소, 반찬 묶음도 30인분 기준. `SHOW_BANQUET_PRICES`가 `false`라 카드 가격은 임시로 숨김(가격 값을 고친 뒤 `true`로 바꾸면 다시 보임). 메뉴 사진(`public/images/banquet/*-v2.webp`, 640×480)은 기존 사진을 AI로 고화질로 다시 만든 예시 이미지라, 페이지에 "사진은 예시 이미지" 안내를 둔다(사진은 30일 캐시라 바꿀 때 파일 이름을 바꾼다). 부대 가격표는 `src/data/banquet-options.ts`(`priceWon: null`이면 가격 칸을 비워 둠, 지금은 육개장·동태탕) |
| `src/components/seo/FaqJsonLd.tsx`, `src/components/common/FaqList.tsx` | FAQ 구조화 데이터와 접이식 목록 |
| `next.config.ts` | CSP 헤더, 리디렉션 |

## 성능·검색 설정 (2026-11-17)

- 페이지 캐시: `open-next.config.ts`에서 OpenNext 페이지 캐시를 KV(`NEXT_INC_CACHE_KV`, 네임스페이스 hanlasan-bbq-next-cache) + 지역 캐시로 쓰고, 캐시된 페이지는 Next 서버를 띄우지 않고 돌려준다(`enableCacheInterception`). 무료 요금제의 요청당 CPU 10ms 한도 때문에 매번 페이지를 새로 그리면 Error 1102(Worker exceeded resource limits)가 났다(캐시 전 CPU 중앙값 65~151ms, 캐시 후 21ms). 1시간(revalidate)이 지난 페이지는 `memoryQueue`가 `WORKER_SELF_REFERENCE`로 다시 만든다. `/inquiry` 등 force-dynamic 페이지는 캐시하지 않는다. 배포 명령(`opennextjs-cloudflare deploy`)이 미리 만든 페이지를 KV에 채운다. 미리보기(workers.dev)에는 KV가 연결되지 않아 캐시가 동작하지 않는다.
- CSS: `experimental.inlineCss`로 CSS를 HTML에 넣는다(별도 CSS 파일 대기 없음). 페이지 캐시가 없을 때 켜면 HTML이 커져 CPU 한도 초과가 늘었으므로, 캐시를 끄면 이것도 같이 끈다.
- 글꼴: Pretendard는 `src/components/layout/FontLoader.tsx`가 페이지 로드가 끝난 뒤 동적 서브셋 CSS를 불러온다(한글 글꼴 약 480KB가 첫 화면 사진과 경쟁하지 않게). 그 전에는 기기 기본 글꼴로 보인다.
- 견적 폼 보안 확인: 메인 빠른 견적 폼의 Turnstile(약 1.7MB)은 폼을 처음 건드릴 때 불러온다(`TurnstileWidget`의 `lazy`). 토큰 전에 제출을 누르면 "보안 확인 중"을 보여 주고 토큰이 오면 자동 제출, 15초 안에 안 오면 전화·문자 안내로 넘어간다.
- 이미지: Cloudflare(OpenNext)에서는 `/_next/image`가 원본을 그대로 보내고 캐시도 없어서 `images.unoptimized: true`로 껐다. 화면용 사진은 `public/images/**`에 WebP로 줄여 둔 파일(가로 최대 1200px)을 쓴다. 새 사진도 WebP로 줄여서 올린다. 메인 첫 화면 사진은 크기별 파일(`tongsamgyeop-v2-480/750.webp`, 원본 900px)을 `EditorialHero`에서 srcset으로 골라 받는다(images.unoptimized라 next/image가 srcset을 만들지 않음). SNS 공유·구조화 데이터용 원본(JPG/PNG)은 메뉴 데이터의 `shareImageSrc`.
- Cloudflare 보안 규칙(사용자 지정 규칙 1/5, 2026-11-19) "비정상 크롤러 차단": EGIHosting(ASN 18779) 접속이나 경로에 역슬래시(`\`, `%5C`)가 들어간 요청을 막는다(검증된 검색 로봇은 예외). 이 크롤러가 이상한 주소를 한꺼번에 긁어 CPU 한도 초과(1102)를 냈다.
- 견적 폼 보안 확인: Turnstile 오류가 나면 1회 자동 재시도, 토큰 대기 30초, "확인 칸이 나타나면 눌러 주세요" 안내(PR #15).
- 캐시 헤더: `public/_headers`에서 `/_next/static/*` 1년, `/images/*` 30일, `/favicon.ico` 7일.
- `public/favicon.ico`: 네이버 검색 결과 사이트 아이콘. 없으면 네이버 수집에서 404로 잡힌다.
- 검색 제외: `/inquiry/new`, `/inquiry/[id]`(비밀글 포함)는 `noindex`. `/inquiry`는 대표 주소(canonical)와 설명을 두고 사이트맵에 포함. 게시판 목록은 색인되므로 빠른 견적 제목은 화면에서 지역(주소)을 빼고 `[빠른 견적] 인원 · 날짜`만 보여 준다(`publicQuickQuoteTitle`, 저장된 제목은 그대로).
- 메인 H1: "통돼지바베큐 출장 · 통삼겹살 바베큐 케이터링" (문구 "불 앞에서 준비한 맛, 행사 자리까지."는 큰 글씨 부제).
- 측정(PageSpeed 모바일, 메인): 작업 전 성능 72, LCP 16.6초, 전송량 8.2MB, 접근성 96, 검색엔진 최적화 92 → 2026-11-17 17:30 성능 79~97(측정마다 흔들림), LCP 2.4~5.8초, 접근성 100, 검색엔진 최적화 100.
- 사진 설명(alt): 카드 안 사진은 옆 제목과 똑같이 쓰지 않는다(예: "통돼지바베큐 출장 바베큐 사진", "OOO 현장 사진"). 블로그 썸네일은 작은 크기(type=s2)로 바꾸면 눈에 띄게 흐려서 원래 크기(s3)를 쓴다.

## 운영 현황 (2026-11-10 기준)

### 분석·측정

| 도구 | 상태 |
|---|---|
| GA4 | 측정 ID `G-F208LM9Z8K` (속성 a412415538p559491432). 주요 이벤트: `generate_lead`(견적 접수), `phone_click`(전화 클릭). Search Console 연결됨 |
| 네이버 전환추적 | 공통키 `s_3cd13a72248` (`src/lib/analytics/naver.ts`). 전환: `lead`(견적 접수, 게시판 등록), `custom001`(전화 클릭). 수집 서버 `wcs.naver.com`은 CSP에 허용. NHN DATA 스크립트 검수 완료(2026-11-19, 신청완료=글 등록 완료, 사용자정의001=전화 클릭 모두 정상). 광고센터 승인 후 다음 날부터 전환 데이터 확인 가능 |
| Google Search Console | URL 프리픽스 속성 `https://xn--oi2b40g9l97kpyk0jjr0ee5l.kr/` (ohb4199@gmail.com) |
| 네이버 서치어드바이저 | 인증 태그 3개(`layout.tsx`): 기존 계정, ohnamsoo3822(광고 계정), 명경지수 계정(2026-12-07). 사이트맵 `/sitemap.xml` 제출됨 |

### 네이버 검색광고 (계정 ohnamsoo3822, 캠페인 '한라산출장바베큐')

- 하루 예산: 캠페인 30,000원. 광고그룹 '한라산출장바베큐_new' 30,000원, '한라산출장바베큐_연말행사' 10,000원(2026-11-17 추가), '한라산출장바베큐_대부도안산' 5,000원(2026-11-17 추가, 시험용). 세 그룹이 캠페인 예산을 함께 씀
- 기본 그룹 소재 2개, 연결 URL에 UTM: `?utm_source=naver&utm_medium=cpc&utm_campaign=powerlink&utm_content=rsa_new` 또는 `rsa_original`
- 연말행사 그룹: 송년회·연말·종무식·시무식 케이터링 키워드 15개, 소재 1개(연결 `/catering`, `utm_content=yearend`). 연말 이후 끄기
- 대부도안산 그룹(시험): 대부도·안산 단체 펜션, 워크숍, MT, 야유회, 통돼지바베큐 키워드 7개, 확장검색 끔, 소재 1개(연결 메인, `utm_content=daebudo_ansan`). 대부도출장바베큐, 대부도출장뷔페, 안산출장바베큐는 기본 그룹에 그대로 둠
- 텍스트 서브링크: '통돼지바베큐'(`/menu#sig-tong-dwaeji`, utm_content=sublink_menu), '빠른견적'(`/inquiry#quote`, utm_content=sublink_quote), '단체행사후기'(블로그). 이미지형 서브링크는 블로그 연결
- 제외 검색어 838개(축제, 바베큐장 대여, 캠핑·펜션, 맛집류, 당일바베큐 등)
- 꺼 둔 키워드: 클릭 없는 지역+바베큐 16개, 야외바베큐, 바베큐파티, 바베큐그릴대여, 출장뷔페 등(2026-11-17)
- 매일 오전 8시 30분 자동 점검 메일 발송(ohb4199@gmail.com)
- 서비스 지역: 전국(원주, 광양 포함, 견적에 따라 다름)

## 문서

- [docs/windows-cloudflare-deployment.md](docs/windows-cloudflare-deployment.md): 수동 배포(WSL)
- [docs/inquiry-board-deployment.md](docs/inquiry-board-deployment.md): 문의 게시판 인프라(D1, 비밀값, Turnstile, Access)
- [docs/launch-checklist.md](docs/launch-checklist.md): 최초 런칭 체크리스트
- `docs/superpowers/`: 기능별 설계·계획 문서
