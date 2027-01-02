/**
 * The delivery services a customer chooses from, in the order the client wants
 * them shown. A vehicle's `delivery_category` holds one of these ids.
 *
 * The website's parcel page and the admin Vehicle Type form list the same four
 * in the same order; the apps can read them from GET /users/delivery-categories.
 */
export const DELIVERY_CATEGORIES = [
  { id: '2wheeler', title: 'Bike Parcel', titles: { en: 'Bike Parcel', hi: 'बाइक पार्सल', gu: 'બાઇક પાર્સલ' } },
  { id: 'auto', title: 'Auto Parcel', titles: { en: 'Auto Parcel', hi: 'ऑटो पार्सल', gu: 'ઓટો પાર્સલ' } },
  { id: 'trucks', title: 'Mini Truck Parcel', titles: { en: 'Mini Truck Parcel', hi: 'मिनी ट्रक पार्सल', gu: 'મિની ટ્રક પાર્સલ' } },
  { id: 'movers', title: 'Packers & Movers', titles: { en: 'Packers & Movers', hi: 'पैकर्स एंड मूवर्स', gu: 'પેકર્સ એન્ડ મૂવર્સ' } },
].map((category, index) => ({ ...category, order: index + 1 }));
