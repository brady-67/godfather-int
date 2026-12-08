import { COMPANY } from '@/lib/company';

export interface LegalSection {
  heading: string;
  body: string[];
}

export interface LegalDoc {
  path: string;
  title: string;
  description: string;
  updated: string;
  sections: LegalSection[];
}

const CONTACT = `Questions? Email ${COMPANY.email}, message us on WhatsApp or visit us at ${COMPANY.hub.building}, ${COMPANY.hub.area}, ${COMPANY.hub.city}.`;

export const PRIVACY: LegalDoc = {
  path: '/privacy',
  title: 'Privacy Policy',
  description: `How ${COMPANY.name} collects, uses and protects your personal information.`,
  updated: 'November 2026',
  sections: [
    {
      heading: 'Information we collect',
      body: [
        'When you create an account, place an order or contact us, we collect your name, email address, phone number, shipping address and the details of your order or enquiry.',
        'We also collect basic technical information (such as browser type and pages visited) to keep the site working and secure.',
      ],
    },
    {
      heading: 'How we use it',
      body: [
        'To process and deliver your orders, confirm payments, provide order tracking, respond to enquiries about our services, and meet our legal and accounting obligations.',
        'We do not sell your personal information.',
      ],
    },
    {
      heading: 'Who we share it with',
      body: [
        'Only with the partners needed to serve you: payment providers, couriers and freight partners, suppliers fulfilling your order, and our hosting and database providers. They may only use your data to provide their service to us.',
      ],
    },
    {
      heading: 'Storage and security',
      body: [
        'Your data is stored with reputable cloud providers and protected with access controls. No online system is completely secure, so please use a strong, unique password for your account.',
      ],
    },
    {
      heading: 'Your rights',
      body: [
        'You may ask to access, correct or delete your personal information, or object to how we use it, in line with applicable data protection laws, including Kenya\'s Data Protection Act, 2019.',
        CONTACT,
      ],
    },
  ],
};

export const TERMS: LegalDoc = {
  path: '/terms',
  title: 'Terms & Conditions',
  description: `The terms that apply when you use the ${COMPANY.name} website, shop and services.`,
  updated: 'November 2026',
  sections: [
    {
      heading: 'About these terms',
      body: [
        `By using this website, placing an order or requesting a service from ${COMPANY.name}, you agree to these terms.`,
      ],
    },
    {
      heading: 'Orders and prices',
      body: [
        'Prices are listed in US dollars. Kenyan shilling (KES) amounts are shown as a guide and are based on an approximate exchange rate, so the final amount may differ slightly.',
        'An order is only confirmed once our team has confirmed availability and payment with you, for example over WhatsApp. We may decline or cancel an order if an item is unavailable or a price was listed in error, and we will refund any payment made.',
      ],
    },
    {
      heading: 'Shipping and delivery',
      body: [
        'Delivery times shown on product pages are estimates, not guarantees, and may be affected by customs, carriers and other factors outside our control. Customers are responsible for any import duties or taxes charged by their country.',
      ],
    },
    {
      heading: 'Services',
      body: [
        'Travel, immigration, sourcing, logistics and business support services are provided on the scope agreed with you in writing. Visa and permit decisions are made by the relevant authorities, and we cannot guarantee their outcome.',
      ],
    },
    {
      heading: 'Liability',
      body: [
        'To the extent permitted by law, we are not liable for indirect or consequential losses, or for delays caused by third parties such as carriers, authorities or suppliers. Nothing in these terms limits rights you have under consumer protection law.',
      ],
    },
    {
      heading: 'Changes and contact',
      body: ['We may update these terms from time to time. The version on this page is the one that applies.', CONTACT],
    },
  ],
};

export const RETURNS: LegalDoc = {
  path: '/returns',
  title: 'Returns Policy',
  description: `Returns, refunds and exchanges for goods bought from ${COMPANY.name}.`,
  updated: 'November 2026',
  sections: [
    {
      heading: 'Returning an item',
      body: [
        'If your item arrives damaged, faulty or not as described, contact us within 7 days of delivery with your tracking code and photos. We will arrange a replacement or refund.',
      ],
    },
    {
      heading: 'Change of mind',
      body: [
        'Unused items in their original packaging may be returned within 7 days of delivery. The customer covers return shipping unless the item was faulty or sent in error.',
      ],
    },
    {
      heading: 'Items that cannot be returned',
      body: [
        'Custom or special-order goods, opened beauty and wellness products, and perishable items cannot be returned unless faulty.',
      ],
    },
    {
      heading: 'Refunds',
      body: [
        'Approved refunds are issued to the original payment method once we receive and inspect the item. Please allow up to 14 days for the refund to appear.',
        CONTACT,
      ],
    },
  ],
};
