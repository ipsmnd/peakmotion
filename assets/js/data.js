/* =========================================================
   PRODUCT CATALOGUE
   Edit this file to add / change products.
   ========================================================= */
var IMG = function (id, w) {
  return 'https://images.unsplash.com/photo-' + id + '?auto=format&fit=crop&w=' + (w || 700) + '&q=80';
};

var CATEGORIES = [
  { id: 'shoes',       name: 'Shoes',       icon: 'bi-lightning-charge' },
  { id: 'apparel',     name: 'Apparel',     icon: 'bi-person-standing' },
  { id: 'bags',        name: 'Bags',        icon: 'bi-bag' },
  { id: 'equipment',   name: 'Equipment',   icon: 'bi-activity' },
  { id: 'nutrition',   name: 'Nutrition',   icon: 'bi-cup-straw' },
  { id: 'accessories', name: 'Accessories', icon: 'bi-smartwatch' }
];

var PRODUCTS = [
  {
    id: 1, name: 'Performance Running Shoes', category: 'shoes', gender: 'men',
    price: 129, oldPrice: 169, rating: 4.9, reviews: 2140, badge: 'Bestseller', isNew: false,
    colors: ['#111111', '#e3194b', '#c8f53a'], sizes: ['7', '8', '9', '10', '11'],
    images: [IMG('1542291026-7eecbc4a4e1f'), IMG('1600185365483-26d7a4cc7519'), IMG('1606107557195-0e29a4b5b4aa')],
    description: 'Lightweight running shoes with responsive foam cushioning and a breathable knit upper, built for daily miles and race day.',
    features: ['Responsive foam midsole', 'Breathable engineered knit', 'Rubber grip outsole', 'Weight: 260 g']
  },
  {
    id: 2, name: 'Gym Duffel Bag', category: 'bags', gender: 'unisex',
    price: 49, oldPrice: 69, rating: 4.8, reviews: 1320, badge: '', isNew: false,
    colors: ['#e3194b', '#111111'], sizes: ['One Size'],
    images: [IMG('1553062407-98eeb64c6a62'), IMG('1622560480605-d83c853bc5c3')],
    description: 'Water-resistant duffel with a ventilated shoe compartment, padded strap and room for a full day of training.',
    features: ['40 L capacity', 'Separate shoe pocket', 'Water-resistant base', 'Padded shoulder strap']
  },
  {
    id: 3, name: 'Protein Shaker Pro', category: 'nutrition', gender: 'unisex',
    price: 24, oldPrice: 34, rating: 4.9, reviews: 3410, badge: 'New', isNew: true,
    colors: ['#111111', '#c8f53a'], sizes: ['700 ml'],
    images: [IMG('1593095948071-474c5cc2989d'), IMG('1602143407151-7111542de6e8')],
    description: 'Leak-proof shaker with a stainless mixing ball and a storage compartment for supplements.',
    features: ['BPA-free', 'Leak-proof lid', 'Dishwasher safe', 'Powder storage base']
  },
  {
    id: 4, name: 'Street Runner Sneakers', category: 'shoes', gender: 'women',
    price: 99, oldPrice: 0, rating: 4.7, reviews: 860, badge: 'New', isNew: true,
    colors: ['#ffffff', '#e7a9bb'], sizes: ['5', '6', '7', '8', '9'],
    images: [IMG('1595950653106-6c9ebd614d3a'), IMG('1525966222134-fcfa99b8ae77')],
    description: 'Everyday sneakers that move from the gym to the street, with a cushioned insole and a clean, minimal look.',
    features: ['Memory foam insole', 'Leather-look upper', 'Flexible sole', 'Easy-clean finish']
  },
  {
    id: 5, name: 'DryFit Training Tee', category: 'apparel', gender: 'men',
    price: 32, oldPrice: 45, rating: 4.6, reviews: 980, badge: 'Sale', isNew: false,
    colors: ['#111111', '#ffffff', '#e3194b'], sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    images: [IMG('1521572163474-6864f9cf17ab'), IMG('1503342217505-b0a15ec3261c')],
    description: 'Quick-dry training tee that pulls sweat away from your skin and stays light through hard sessions.',
    features: ['Moisture-wicking fabric', 'Anti-odour finish', 'Athletic fit', '4-way stretch']
  },
  {
    id: 6, name: 'Essential Zip Hoodie', category: 'apparel', gender: 'unisex',
    price: 69, oldPrice: 0, rating: 4.8, reviews: 640, badge: '', isNew: true,
    colors: ['#2b2b2b', '#7c3aed'], sizes: ['S', 'M', 'L', 'XL'],
    images: [IMG('1556821840-3a63f95609a7'), IMG('1620799140408-edc6dcb6d633')],
    description: 'Soft brushed-fleece hoodie for warm-ups, cool-downs and everything in between.',
    features: ['Brushed fleece lining', 'Full-length zip', 'Kangaroo pockets', 'Ribbed cuffs']
  },
  {
    id: 7, name: 'Sculpt High-Rise Leggings', category: 'apparel', gender: 'women',
    price: 58, oldPrice: 78, rating: 4.9, reviews: 1750, badge: 'Bestseller', isNew: false,
    colors: ['#111111', '#e3194b', '#7c3aed'], sizes: ['XS', 'S', 'M', 'L', 'XL'],
    images: [IMG('1506629082955-511b1aa562c8'), IMG('1571019613454-1cb2f99b2d8b')],
    description: 'Squat-proof high-rise leggings with a sculpting waistband and a hidden phone pocket.',
    features: ['Squat-proof fabric', 'High-rise waistband', 'Side phone pocket', 'Flatlock seams']
  },
  {
    id: 8, name: 'Adjustable Dumbbell Set', category: 'equipment', gender: 'unisex',
    price: 189, oldPrice: 249, rating: 4.8, reviews: 520, badge: 'Sale', isNew: false,
    colors: ['#111111'], sizes: ['2–24 kg'],
    images: [IMG('1583454110551-21f2fa2afe61'), IMG('1534438327276-14e5300c3a48')],
    description: 'Space-saving adjustable dumbbells: switch weight in seconds with a simple dial.',
    features: ['2–24 kg per dumbbell', 'Quick-turn dial', 'Anti-slip grip', 'Storage tray included']
  },
  {
    id: 9, name: 'Pro Yoga Mat 6 mm', category: 'equipment', gender: 'unisex',
    price: 39, oldPrice: 0, rating: 4.7, reviews: 1100, badge: '', isNew: false,
    colors: ['#7c3aed', '#e7a9bb', '#111111'], sizes: ['183 × 61 cm'],
    images: [IMG('1544367567-0f2fcb009e0b'), IMG('1518611012118-696072aa579a')],
    description: 'Non-slip, extra-cushioned mat with alignment lines for yoga, pilates and floor work.',
    features: ['6 mm cushioning', 'Non-slip texture', 'Alignment lines', 'Carry strap included']
  },
  {
    id: 10, name: 'Fitness Smart Watch', category: 'accessories', gender: 'unisex',
    price: 149, oldPrice: 199, rating: 4.6, reviews: 730, badge: 'Sale', isNew: false,
    colors: ['#111111', '#c0c0c0'], sizes: ['One Size'],
    images: [IMG('1523275335684-37898b6baf30'), IMG('1508685096489-7aacd43bd3b1')],
    description: 'Tracks heart rate, sleep, steps and 20+ workout modes, with up to 10 days of battery.',
    features: ['Heart-rate monitor', '20+ sport modes', '10-day battery', 'Water resistant 5 ATM']
  },
  {
    id: 11, name: 'Wireless Sport Headphones', category: 'accessories', gender: 'unisex',
    price: 79, oldPrice: 0, rating: 4.5, reviews: 410, badge: 'New', isNew: true,
    colors: ['#111111', '#ffffff'], sizes: ['One Size'],
    images: [IMG('1505740420928-5e560c06d30e'), IMG('1484704849700-f032a568e944')],
    description: 'Sweat-resistant wireless headphones with deep bass and a secure fit for every workout.',
    features: ['30-hour battery', 'Sweat resistant', 'Fast charge', 'Built-in mic']
  },
  {
    id: 12, name: 'Trail Pro Hiking Shoes', category: 'shoes', gender: 'men',
    price: 139, oldPrice: 0, rating: 4.7, reviews: 390, badge: '', isNew: false,
    colors: ['#4b3b2a', '#111111'], sizes: ['7', '8', '9', '10', '11', '12'],
    images: [IMG('1608231387042-66d1773070a5'), IMG('1491553895911-0055eca6402d')],
    description: 'Grippy, supportive trail shoes for rocky paths and long hikes.',
    features: ['Lugged outsole', 'Toe protection', 'Water-repellent upper', 'Cushioned midsole']
  },
  {
    id: 13, name: 'Everyday Training Backpack', category: 'bags', gender: 'unisex',
    price: 59, oldPrice: 75, rating: 4.6, reviews: 280, badge: 'Sale', isNew: false,
    colors: ['#111111', '#2b2b2b'], sizes: ['25 L'],
    images: [IMG('1622560480605-d83c853bc5c3'), IMG('1553062407-98eeb64c6a62')],
    description: 'Backpack with a padded laptop sleeve and a separate wet/dry pocket for gym clothes.',
    features: ['15" laptop sleeve', 'Wet/dry pocket', 'Bottle side pockets', 'Breathable back panel']
  },
  {
    id: 14, name: 'Insulated Water Bottle', category: 'nutrition', gender: 'unisex',
    price: 29, oldPrice: 0, rating: 4.8, reviews: 2050, badge: '', isNew: false,
    colors: ['#c8f53a', '#111111', '#e3194b'], sizes: ['750 ml'],
    images: [IMG('1602143407151-7111542de6e8'), IMG('1593095948071-474c5cc2989d')],
    description: 'Double-wall steel bottle keeps drinks cold for 24 hours or hot for 12.',
    features: ['24 h cold / 12 h hot', 'Stainless steel', 'Leak-proof cap', 'BPA-free']
  },
  {
    id: 15, name: 'Women’s Sports Bra', category: 'apparel', gender: 'women',
    price: 38, oldPrice: 0, rating: 4.8, reviews: 920, badge: 'New', isNew: true,
    colors: ['#111111', '#e7a9bb'], sizes: ['XS', 'S', 'M', 'L'],
    images: [IMG('1574680096145-d05b474e2155'), IMG('1506629082955-511b1aa562c8')],
    description: 'Medium-support sports bra with removable pads and a soft, breathable band.',
    features: ['Medium support', 'Removable pads', 'Racerback design', 'Quick-dry fabric']
  },
  {
    id: 16, name: 'Massage Recovery Gun', category: 'equipment', gender: 'unisex',
    price: 119, oldPrice: 159, rating: 4.7, reviews: 610, badge: 'Bestseller', isNew: false,
    colors: ['#111111'], sizes: ['One Size'],
    images: [IMG('1617952986600-802f965dcdbc'), IMG('1518611012118-696072aa579a')],
    description: 'Deep-tissue percussion massager with 6 heads and 5 speeds to speed up recovery.',
    features: ['5 speed levels', '6 massage heads', 'Quiet motor', 'Carry case included']
  }
];

var COUPONS = {
  PEAK10: { type: 'percent', value: 10, label: '10% off' },
  SAVE20: { type: 'flat', value: 20, min: 100, label: '$20 off orders over $100' },
  FREESHIP: { type: 'ship', value: 0, label: 'Free shipping' }
};
