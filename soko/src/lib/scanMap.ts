// Maps words that MobileNet may return (English) to search terms for Soko.
// Each rule: if the MobileNet label contains any of `match`, we suggest `terms`.
// Edit this list freely as you learn what your customers scan.

export type ScanRule = {
  match: string[];
  terms: { en: string; sw: string; search: string };
};

export const SCAN_RULES: ScanRule[] = [
  {
    match: ['shoe', 'sneaker', 'sandal', 'loafer', 'boot', 'clog', 'running shoe', 'moccasin'],
    terms: { en: 'Shoes', sw: 'Viatu', search: 'shoes' },
  },
  {
    match: ['sock', 'stocking'],
    terms: { en: 'Socks', sw: 'Soksi', search: 'socks' },
  },
  {
    match: ['wig', 'hairpiece'],
    terms: { en: 'Wigs', sw: 'Wigi', search: 'wig' },
  },
  {
    match: ['jersey', 'shirt', 't-shirt', 'sweatshirt', 'cardigan', 'blouse'],
    terms: { en: 'Shirts', sw: 'Mashati', search: 'shirt' },
  },
  {
    match: ['jean', 'trouser', 'pants', 'denim', 'miniskirt', 'skirt'],
    terms: { en: 'Trousers and skirts', sw: 'Suruali na sketi', search: 'trousers' },
  },
  {
    match: ['dress', 'gown', 'abaya', 'kimono', 'sarong', 'poncho'],
    terms: { en: 'Dresses', sw: 'Magauni', search: 'dress' },
  },
  {
    match: ['handbag', 'purse', 'bag', 'backpack', 'wallet', 'pouch'],
    terms: { en: 'Bags', sw: 'Mikoba', search: 'bag' },
  },
  {
    match: ['cellular telephone', 'cell phone', 'mobile phone', 'smartphone', 'iphone', 'phone', 'dial telephone'],
    terms: { en: 'Phones', sw: 'Simu', search: 'phone' },
  },
  {
    match: ['laptop', 'notebook', 'computer', 'desktop computer', 'monitor', 'keyboard', 'mouse'],
    terms: { en: 'Computers', sw: 'Kompyuta', search: 'laptop' },
  },
  {
    match: ['television', 'tv', 'screen', 'home theater'],
    terms: { en: 'TVs', sw: 'Runinga', search: 'tv' },
  },
  {
    match: ['headphone', 'earphone', 'headset', 'speaker', 'loudspeaker', 'microphone'],
    terms: { en: 'Audio', sw: 'Vifaa vya sauti', search: 'speaker' },
  },
  {
    match: ['joystick', 'game controller', 'remote control', 'controller'],
    terms: { en: 'Game controllers', sw: 'Kidhibiti cha mchezo', search: 'controller' },
  },
  {
    match: ['watch', 'wristwatch', 'digital watch', 'analog clock', 'stopwatch'],
    terms: { en: 'Watches', sw: 'Saa', search: 'watch' },
  },
  {
    match: ['sunglass', 'sunglasses', 'spectacles', 'glasses'],
    terms: { en: 'Glasses', sw: 'Miwani', search: 'glasses' },
  },
  {
    match: ['sofa', 'couch', 'studio couch', 'loveseat'],
    terms: { en: 'Sofas', sw: 'Makochi', search: 'sofa' },
  },
  {
    match: ['chair', 'rocking chair', 'folding chair', 'barber chair', 'throne', 'armchair'],
    terms: { en: 'Chairs', sw: 'Viti', search: 'chair' },
  },
  {
    match: ['table', 'desk', 'dining table', 'coffee table'],
    terms: { en: 'Tables', sw: 'Meza', search: 'table' },
  },
  {
    match: ['bed', 'cradle', 'bunk bed', 'mattress', 'four-poster'],
    terms: { en: 'Beds', sw: 'Vitanda', search: 'bed' },
  },
  {
    match: ['wardrobe', 'chiffonier', 'cabinet', 'bookcase', 'dresser', 'shelf'],
    terms: { en: 'Cabinets and wardrobes', sw: 'Kabati', search: 'cabinet' },
  },
  {
    match: ['refrigerator', 'fridge', 'freezer'],
    terms: { en: 'Refrigerators', sw: 'Friji', search: 'fridge' },
  },
  {
    match: ['microwave', 'oven', 'stove', 'toaster', 'blender', 'kettle', 'pot', 'frying pan', 'wok', 'cooker'],
    terms: { en: 'Kitchen items', sw: 'Vifaa vya jikoni', search: 'kitchen' },
  },
  {
    match: ['fan', 'electric fan', 'air conditioner', 'heater'],
    terms: { en: 'Fans', sw: 'Feni', search: 'fan' },
  },
  {
    match: ['car', 'sports car', 'minivan', 'convertible', 'jeep', 'limousine', 'cab', 'pickup', 'van', 'station wagon'],
    terms: { en: 'Cars', sw: 'Magari', search: 'car' },
  },
  {
    match: ['motor scooter', 'moped', 'motorcycle', 'scooter'],
    terms: { en: 'Motorcycles', sw: 'Pikipiki', search: 'motorcycle' },
  },
  {
    match: ['mountain bike', 'bicycle', 'bike', 'tricycle'],
    terms: { en: 'Bicycles', sw: 'Baiskeli', search: 'bicycle' },
  },
  {
    match: ['lipstick', 'lotion', 'perfume', 'cosmetic', 'face powder', 'makeup', 'sunscreen', 'hair spray'],
    terms: { en: 'Beauty products', sw: 'Bidhaa za urembo', search: 'beauty' },
  },
  {
    match: ['rice', 'bread', 'banana', 'orange', 'pineapple', 'mango', 'tomato', 'potato', 'maize', 'corn', 'egg', 'bean'],
    terms: { en: 'Food', sw: 'Chakula', search: 'food' },
  },
];

export type ScanSuggestion = { en: string; sw: string; search: string };

// Given MobileNet labels (e.g. "running shoe, jogging shoe"), return up to 3 unique suggestions.
export function suggestFromLabels(labels: string[]): ScanSuggestion[] {
  const out: ScanSuggestion[] = [];
  const seen = new Set<string>();
  for (const label of labels) {
    const lower = label.toLowerCase();
    for (const rule of SCAN_RULES) {
      if (rule.match.some((m) => lower.includes(m))) {
        if (!seen.has(rule.terms.search)) {
          seen.add(rule.terms.search);
          out.push(rule.terms);
        }
      }
    }
    if (out.length >= 3) break;
  }
  return out.slice(0, 3);
}