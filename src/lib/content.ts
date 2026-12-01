/**
 * Copy that depends on the Track 2 switch and the fumigation setting in config/site.ts.
 * Keeps "only promise what Valano can do today" in one place.
 */
import { site } from '../config/site';
import { t, fill, type Lang } from '../i18n';

export const promises = (lang: Lang) => {
  const p = t(lang).promises.items;
  const pestText = site.directExport ? p.pestFree.export : site.fumigatorEveryLoad ? p.pestFree.fumigated : p.pestFree.checked;
  return [
    { key: 'cleaned', icon: 'sieve', title: p.cleaned.title, text: p.cleaned.text },
    { key: 'dry', icon: 'dry', title: p.dry.title, text: p.dry.text },
    { key: 'pest', icon: 'shield', title: p.pestFree.title, text: pestText },
    { key: 'docs', icon: 'document', title: p.documented.title, text: site.directExport ? p.documented.export : p.documented.supply },
    { key: 'reach', icon: 'phone', title: p.reachable.title, text: p.reachable.text },
  ] as const;
};

/** Short process for the home page. */
export const shortSteps = (lang: Lang) => {
  const s = t(lang).home.process.steps;
  if (site.directExport) return [s.buy, s.clean, s.dry, s.fumigateInspect, s.seal];
  return site.fumigatorEveryLoad ? [s.buy, s.clean, s.dry, s.fumigate, s.deliver] : [s.buy, s.clean, s.dry, s.deliver];
};

/** Full process for the Quality page. */
export const fullSteps = (lang: Lang) => {
  const s = t(lang).quality.steps;
  const dry = { ...s.dry, text: fill(s.dry.text, { lab: site.labName }) };
  if (site.directExport) return [s.buy, s.clean, dry, s.fumigate, s.seal];
  return site.fumigatorEveryLoad ? [s.buy, s.clean, dry, s.fumigateSupply, s.deliver] : [s.buy, s.clean, dry, s.deliver];
};

export const specRows = (lang: Lang) => {
  const s = t(lang).hibiscus.spec;
  const v = site.spec;
  return [
    s.colour,
    { measure: s.moisture.measure, limit: fill(s.moisture.limit, { v: v.moistureMax }) },
    { measure: s.foreign.measure, limit: fill(s.foreign.limit, { v: v.foreignMatterMax }) },
    { measure: s.broken.measure, limit: fill(s.broken.limit, { v: v.brokenMax }) },
    s.insects,
    s.salmonella,
    { measure: s.ash.measure, limit: fill(s.ash.limit, { v: v.ashMax }) },
  ];
};

export const supplyDetails = (lang: Lang) => {
  const d = t(lang).hibiscus.details;
  const mode = site.directExport ? 'export' : 'supply';
  return [
    { term: d.packaging.term, text: d.packaging.text },
    ...(site.directExport ? [{ term: d.container.term, text: d.container.text }] : []),
    { term: d.minimum.term, text: d.minimum[mode] },
    { term: d.shipping.term, text: d.shipping[mode] },
    { term: d.season.term, text: d.season.text },
  ];
};
