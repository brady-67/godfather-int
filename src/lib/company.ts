const HUB_QUERY = 'Lotus Plaza, Westlands, Nairobi, Kenya';

// To lock the map pin to the exact spot, paste the coordinates from Google Maps here
// (right-click the Lotus Plaza pin, click the numbers at the top), e.g. '-1.2641,36.8021'.
// While empty, Google searches for the address above.
const HUB_PIN = '';
const HUB_TARGET = HUB_PIN || HUB_QUERY;

export const COMPANY = {
  name: 'Godfather International Trading LLC',
  foundedYear: 2025,
  whatsappHref: 'https://wa.me/8613570248083',
  // Public support address. Enquiry-form emails go to the address your Web3Forms key was created for.
  email: 'support@godfatherint.com',
  headquarters: 'Guangzhou, China',
  // Paste your real profile links here. An icon only shows in the footer once its link is filled in.
  socials: {
    instagram: '',
    tiktok: '',
    facebook: '',
  },
  hours: {
    short: 'Mon \u2013 Sat, 9am \u2013 6pm EAT',
    long: 'Monday \u2013 Saturday, 9:00 am \u2013 6:00 pm EAT',
  },
  hub: {
    name: 'Nairobi Hub',
    building: 'Lotus Plaza',
    area: 'Westlands',
    city: 'Nairobi, Kenya',
    address: HUB_QUERY,
    mapEmbedSrc: `https://www.google.com/maps?q=${encodeURIComponent(HUB_TARGET)}&z=16&output=embed`,
    mapsHref: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(HUB_TARGET)}`,
    directionsHref: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(HUB_TARGET)}&travelmode=driving`,
  },
} as const;

export function whatsappLink(message: string): string {
  return `${COMPANY.whatsappHref}?text=${encodeURIComponent(message)}`;
}
