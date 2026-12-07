import type { BanquetMenuItem } from '@/types';

// 잔치 메뉴 카드의 반찬 가격 표시 여부. 가격 정리 전까지 임시로 숨긴다(가격 값은 그대로 둔다).
export const SHOW_BANQUET_PRICES = false;

export const BANQUET_ITEMS: BanquetMenuItem[] = [
  { id: 'hongeo-muchim',    name: '홍어무침',          portion: '400g',        price: '20,000원', imageSrc: '/images/banquet/hongeo-muchim-v2.webp' },
  { id: 'ojingeo-muchim',   name: '오징어무침',        portion: '30인분',      price: '14,000원', imageSrc: '/images/banquet/ojingeo-muchim-v2.webp' },
  { id: 'golbaengi-muchim', name: '골뱅이무침',        portion: '30인분',      price: '19,000원', imageSrc: '/images/banquet/golbaengi-muchim-v2.webp' },
  { id: 'japchae',          name: '잡채',              portion: '30인분',      price: '25,000원', imageSrc: '/images/banquet/japchae-v2.webp' },
  { id: 'dubu-kimchi',      name: '두부김치',          portion: '30인분',      price: '15,000원', imageSrc: '/images/banquet/dubu-kimchi-v2.webp' },
  { id: 'gwail-salad',      name: '과일사라다',        portion: '30인분',      price: '25,000원', imageSrc: '/images/banquet/gwail-salad-v2.webp' },
  { id: 'kimchi-jjigae',    name: '김치찌개',          portion: '30인분',      price: '5,000원',  imageSrc: '/images/banquet/kimchi-jjigae-v2.webp' },
  { id: 'dongtae-tang',     name: '동태탕',            portion: '30인분',      price: '6,000원',  imageSrc: '/images/banquet/dongtae-tang-v2.webp' },
  { id: 'eomuk-tang',       name: '어묵탕',            portion: '30인분',      price: '5,000원',  imageSrc: '/images/banquet/eomuk-tang-v2.webp' },
  { id: 'yachae-set',       name: '야채set',           portion: '30인분',      price: '40,000원', imageSrc: '/images/banquet/yachae-set-v2.webp' },
  { id: 'pogi-kimchi',      name: '포기김치(국내산)',  portion: '30인분',      price: '30,000원', imageSrc: '/images/banquet/pogi-kimchi-v2.webp' },
  { id: 'modeun-jeon',      name: '모둠전',            portion: '30인분',      price: '20,000원', imageSrc: '/images/banquet/modeun-jeon-v2.webp' },
];
