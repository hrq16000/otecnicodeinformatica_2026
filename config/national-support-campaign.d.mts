import { nationalSupportSocial } from "./national-support-social.mjs";

export const nationalSupportCampaign: {
  path: "/oferta-suporte-brasil";
  title: string;
  description: string;
  socialImage: typeof nationalSupportSocial;
  relatedLinks: { path: string; label: string }[];
  faq: { question: string; answer: string }[];
};
