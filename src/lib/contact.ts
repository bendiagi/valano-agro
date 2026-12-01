import { site, digits, isSet } from '../config/site';
import { t, path, type Lang } from '../i18n';

/** WhatsApp link with the brief's pre-filled message. Falls back to the quote page until the number is set. */
export const whatsappHref = (lang: Lang) => {
  const number = digits(site.contact.whatsapp);
  if (!number) return `${path('quote', lang)}#contact`;
  return `https://wa.me/${number}?text=${encodeURIComponent(t(lang).quote.whatsappMessage)}`;
};

export const telHref = () => {
  const number = digits(site.contact.phone);
  return number ? `tel:+${number}` : undefined;
};

export const mailHref = () => (isSet(site.contact.email) ? `mailto:${site.contact.email}` : undefined);

const pad = (h: number) => `${String(((h % 24) + 24) % 24).padStart(2, '0')}:00`;

/** Office hours in Lagos (UTC+1) and Mexico City (UTC−6, no daylight saving since 2022). */
export const officeHours = (lang: Lang) => {
  const h = site.officeHours;
  const wrap = (s: string) => (h.confirmed ? s : `[${s}]`);
  return {
    days: wrap(h.days[lang]),
    lagos: wrap(`${pad(h.openLagos)}–${pad(h.closeLagos)}`),
    mexico: wrap(`${pad(h.openLagos - 7)}–${pad(h.closeLagos - 7)}`),
  };
};
