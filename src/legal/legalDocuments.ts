export type LegalDocKey =
  | "privacy"
  | "terms"
  | "shipping"
  | "returns"
  | "cookies"
  | "imprint"
  | "accessibility";

export interface LegalEntityInfo {
  entityName: string;
  crNumber: string;
  vatNumber: string;
  address: string;
  supportEmail: string;
}

export interface LegalDocument {
  key: LegalDocKey;
  title: string;
  effectiveDate: string;
  sections: { heading: string; paragraphs: string[] }[];
}

export function buildLegalDocuments(entity: LegalEntityInfo): Record<LegalDocKey, LegalDocument> {
  const effectiveDate = "November 27, 2026";
  return {
    privacy: {
      key: "privacy",
      title: "Privacy Policy (GDPR & Saudi PDPL)",
      effectiveDate,
      sections: [
        {
          heading: "1. Data Controller",
          paragraphs: [
            `${entity.entityName} (${entity.address}; Registration: ${entity.crNumber}) acts as the Data Controller for personal information collected through hurufe.com. Privacy inquiries may be directed to ${entity.supportEmail}.`,
          ],
        },
        {
          heading: "2. Categories of Personal Data Processed",
          paragraphs: [
            "Order & Fulfillment Data: full name, shipping address, email address, phone number, selected jewelry specifications, and the Arabic name engraving string you confirm.",
            "Concierge & Newsletter Data: contact form messages, optional order references, and email subscription consent timestamps.",
            "Technical & Consent Audit Data: strictly necessary cart/preference storage, cookie consent selections, and SHA-256 salted-hash IP records for abuse prevention and legal consent proof.",
            "Payment Data: HURUFÉ never stores or inspects raw payment card numbers. All card transactions are processed directly by Stripe Payments under PCI-DSS Level 1 certification.",
          ],
        },
        {
          heading: "3. Lawful Bases & Retention",
          paragraphs: [
            "We process order and delivery information strictly under Contract Performance (GDPR Art. 6(1)(b) & Saudi PDPL Art. 5). Newsletter communications run solely on explicit opt-in Consent (Art. 6(1)(a)), revocable anytime via one-click unsubscribe.",
            "Commercial order records are retained for statutory tax and warranty obligations (up to 6 years). Contact correspondence is purged or anonymized after 24 months unless linked to an active warranty claim.",
          ],
        },
        {
          heading: "4. Your Rights",
          paragraphs: [
            `Under the EU/UK GDPR and the Saudi Personal Data Protection Law (PDPL), you have the right to access, rectify, erase, restrict, or port your personal data, and to withdraw consent at any time without affecting prior lawful processing. Contact ${entity.supportEmail} and we will respond within 30 calendar days.`,
          ],
        },
      ],
    },
    terms: {
      key: "terms",
      title: "Terms & Conditions of Sale",
      effectiveDate,
      sections: [
        {
          heading: "1. Scope & Merchant Identification",
          paragraphs: [
            `These Terms govern all bespoke jewelry commissions placed on hurufe.com with ${entity.entityName} (${entity.address}, Commercial Reg: ${entity.crNumber}, VAT: ${entity.vatNumber}).`,
          ],
        },
        {
          heading: "2. Custom Fabrication & Spelling Accuracy",
          paragraphs: [
            "Every HURUFÉ necklace is cut to order strictly according to the Arabic text, script style, finish, and chain length confirmed by you at checkout. Automated translation is never applied.",
            "By checking the spelling confirmation at checkout, you certify that the Arabic orthography displayed in your order summary is accurate. Modifications may only be requested within 4 hours of order placement before laser cutting commences.",
          ],
        },
        {
          heading: "3. Pricing, Currency & Payment",
          paragraphs: [
            "All authoritative checkout totals are calculated on our server in Saudi Riyals (SAR). Displayed USD/EUR/GBP/AED figures are indicative estimates; final card settlement currency conversion is applied by Stripe or your card issuer.",
          ],
        },
        {
          heading: "4. Statutory Bespoke Exemption & 12-Month Warranty",
          paragraphs: [
            "Because each pendant is personalized to your custom specifications, change-of-mind cancellation or return rights do not apply once fabrication starts, pursuant to EU Consumer Rights Directive 2011/83/EU Art. 16(c) and Saudi E-Commerce Law Art. 13.",
            "Every piece includes a 12-month craftsmanship warranty covering clasp failure, chain links, and fabrication defects against your confirmed order specification.",
          ],
        },
      ],
    },
    shipping: {
      key: "shipping",
      title: "Shipping & Delivery Policy",
      effectiveDate,
      sections: [
        {
          heading: "1. Atelier Production Lead Time",
          paragraphs: [
            "Each personalized pendant is drafted, precision-cut, hand-polished, and plated in 3 to 5 business days before dispatch.",
          ],
        },
        {
          heading: "2. Rates & Transit Estimates",
          paragraphs: [
            "Complimentary insured courier shipping applies automatically to all orders of 350.00 SAR or more. Orders below 350.00 SAR carry a flat 29.00 SAR insured courier fee.",
            "Estimated courier transit after dispatch: 1–3 business days within Saudi Arabia & GCC; 4–8 business days for Europe, UK, and North America.",
          ],
        },
        {
          heading: "3. Customs, Duties & Lost Parcels",
          paragraphs: [
            "International shipments outside the GCC may be subject to local import VAT or customs clearance fees assessed by the destination country. All parcels travel insured until signature upon delivery.",
          ],
        },
      ],
    },
    returns: {
      key: "returns",
      title: "Returns, Exchanges & Bespoke Policy",
      effectiveDate,
      sections: [
        {
          heading: "1. Bespoke Personalization Rule",
          paragraphs: [
            "Personalized Arabic calligraphy necklaces are crafted uniquely for each client and cannot be restocked. Consequently, returns or exchanges for change of mind or buyer spelling error are not accepted once production has started.",
          ],
        },
        {
          heading: "2. Defective or Incorrectly Crafted Items",
          paragraphs: [
            `If your piece arrives damaged in transit, contains a manufacturing flaw, or differs from the Arabic spelling recorded on your confirmed order, notify ${entity.supportEmail} within 14 days of delivery with clear photographs. We will craft a complimentary replacement or issue a full refund including shipping.`,
          ],
        },
      ],
    },
    cookies: {
      key: "cookies",
      title: "Cookie & Local Storage Policy",
      effectiveDate,
      sections: [
        {
          heading: "1. Strictly Necessary Storage",
          paragraphs: [
            "HURUFÉ uses essential browser storage exclusively to retain your shopping bag selection, preferred display language (EN/AR), selected display currency, and your recorded privacy consent choice. No third-party advertising trackers are loaded by default.",
          ],
        },
        {
          heading: "2. Optional Categories",
          paragraphs: [
            "Analytics and marketing cookies remain strictly disabled unless you explicitly opt in via the Cookie Banner or Footer 'Cookie Preferences' link. You can withdraw consent at any time.",
          ],
        },
      ],
    },
    imprint: {
      key: "imprint",
      title: "Legal Imprint & Merchant Disclosure",
      effectiveDate,
      sections: [
        {
          heading: "Merchant Information",
          paragraphs: [
            `Legal Entity: ${entity.entityName}`,
            `Commercial Registration: ${entity.crNumber}`,
            `VAT / Tax ID: ${entity.vatNumber}`,
            `Atelier & Registered Office: ${entity.address}`,
            `Client Concierge & Legal Contact: ${entity.supportEmail}`,
          ],
        },
        {
          heading: "Intellectual Property",
          paragraphs: [
            "All calligraphic compositions, brand marks (HURUFÉ / حروف), photography, and storefront software are protected by applicable copyright and trademark laws.",
          ],
        },
      ],
    },
    accessibility: {
      key: "accessibility",
      title: "Accessibility Statement",
      effectiveDate,
      sections: [
        {
          heading: "WCAG 2.1 AA Commitment",
          paragraphs: [
            "HURUFÉ is engineered to meet WCAG 2.1 Level AA standards: full keyboard navigation, visible gold focus indicators, semantic landmark hierarchy, ARIA live announcements for bag and form actions, bilingual LTR/RTL directional support, and automatic suppression of motion under prefers-reduced-motion.",
            `If you encounter any accessibility barrier, please write to ${entity.supportEmail} for immediate assistance.`,
          ],
        },
      ],
    },
  };
}
