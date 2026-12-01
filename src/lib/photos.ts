/**
 * Interim photos: close-ups of dried hibiscus calyces from Unsplash (free licence),
 * served from Unsplash's image CDN. The brief asks for real Valano photos within the
 * first month: replace each entry with a local file in /public/photos and set stock: false.
 */
export interface PhotoSource {
  /** Unsplash photo id (images.unsplash.com/photo-<id>) or a local path starting with / */
  src: string;
  width: number;
  height: number;
  stock: boolean;
  credit?: string;
}

export const photos = {
  pileTop: { src: '1713084875941-2bb094d81e02', width: 6000, height: 4000, stock: true, credit: 'https://unsplash.com/photos/GDlWZ1FUfjc' },
  pileClose: { src: '1713084874678-9154f939f51f', width: 6000, height: 4000, stock: true, credit: 'https://unsplash.com/photos/X3R0jvFeLss' },
  calyces: { src: '1620729855140-b779f2d9fd45', width: 4000, height: 5178, stock: true, credit: 'https://unsplash.com/photos/J1Zg9Wb-Od8' },
  market: { src: '1585044540031-080208462dec', width: 4000, height: 3004, stock: true, credit: 'https://unsplash.com/photos/vw4nS7sCI5Q' },
} satisfies Record<string, PhotoSource>;

export type PhotoKey = keyof typeof photos;

export const photoUrl = (p: PhotoSource, w: number, ratio?: [number, number]) => {
  if (p.src.startsWith('/')) return p.src;
  const ar = ratio ? `&ar=${ratio[0]}:${ratio[1]}` : '';
  return `https://images.unsplash.com/photo-${p.src}?auto=format&fit=crop&crop=entropy&w=${w}&q=70${ar}`;
};
