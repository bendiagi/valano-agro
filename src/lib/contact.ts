import { site, digits, isSet } from '../config/site';
import type { Lang } from '../i18n';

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
