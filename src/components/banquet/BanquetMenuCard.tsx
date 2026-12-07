import Image from 'next/image';
import type { BanquetMenuItem } from '@/types';
export default function BanquetMenuCard({
  item,
  preload = false,
  showPrice = true,
}: {
  item: BanquetMenuItem;
  preload?: boolean;
  showPrice?: boolean;
}) {
  return (
    <article>
      <div className="bg-surface-2 relative aspect-[4/3] overflow-hidden rounded-xl">
        {item.imageSrc ? (
          <Image
            src={item.imageSrc}
            alt={`${item.name} 사진`}
            fill
            className="object-cover"
            sizes="(max-width:767px) 50vw, 400px"
            preload={preload}
          />
        ) : (
          <p className="text-fg-muted p-6">사진 준비중</p>
        )}
      </div>
      <div className="pt-4 pb-5">
        <h2 className="text-xl font-bold">{item.name}</h2>
        {(item.portion || showPrice) && (
          <div className="mt-2 flex flex-wrap justify-between gap-2">
            {item.portion && <p className="text-fg-muted text-sm">{item.portion}</p>}
            {showPrice && <p className="font-semibold">{item.price}</p>}
          </div>
        )}
      </div>
    </article>
  );
}
