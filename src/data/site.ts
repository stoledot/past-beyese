//src/data/site.ts - Contiene la información de la marca, navegación y productos del sitio web.

export const brand = {
  name: 'Be & Ese',
  phone: '33 2965 6607',
  whatsapp: '523329656607',
  instagram: 'https://instagram.com/',
  facebook: 'https://facebook.com/',
};

export const navItems = [
  { label: 'Mi cuenta', href: '/cuenta', note: 'Administra tus pedidos y tu información' },
  { label: 'Catálogo', href: '/tienda', note: 'Pasteles, panqués y antojos' },
  //{ label: 'Otras cosas que hacemos', href: '/otras-cosas', note: 'Detalles para celebrar' },
  { label: 'Quiénes somos', href: '/nosotros', note: 'Una historia hecha en casa' },
  { label: 'Redes y contacto', href: '/contacto', note: 'Sigamos en contacto' },
  { label: 'Haz tu pedido por WhatsApp', href: '/pedido', note: 'Cuéntanos qué se te antoja' },
  { label: 'Políticas', href: '/politicas', note: 'Entregas, cambios y pagos' },
  { label: 'Términos y condiciones', href: '/terminos', note: 'Información de compra' },
];

export const products = [
  { name: 'Pastel de chocolate', category: 'Pasteles', price: '$2,690', description: 'Bizcocho suave, chocolate intenso y una cubierta brillante.', emoji: '🍫', tone: 'from-rose-100 to-orange-100' },
  { name: 'Tiramisú', category: 'Pasteles', price: '$2,850', description: 'Capas de café, crema ligera y cacao espolvoreado.', emoji: '☕', tone: 'from-amber-100 to-yellow-50' },
  { name: 'Pastel de zanahoria', category: 'Pasteles', price: '$1,350', description: 'Especiado, húmedo y terminado con betún de queso crema.', emoji: '🥕', tone: 'from-orange-100 to-rose-50' },
  { name: 'Panqué de plátano', category: 'Panqués', price: '$450', description: 'Plátano maduro y miga tierna para acompañar el café.', emoji: '🍌', tone: 'from-yellow-100 to-amber-50' },
  { name: 'Galletas de mantequilla', category: 'Galletas', price: '$780', description: 'Doraditas, delicadas y hechas para compartir.', emoji: '🍪', tone: 'from-yellow-100 to-orange-50' },
  { name: 'Cheesecake de zarzamora', category: 'Repostería', price: '$1,450', description: 'Cremoso cheesecake con una capa de fruta agridulce.', emoji: '🫐', tone: 'from-violet-100 to-pink-50' },
  { name: 'Flan de queso', category: 'Repostería', price: '$750', description: 'Sedoso, casero y bañado en caramelo.', emoji: '🍮', tone: 'from-orange-100 to-yellow-50' },
  { name: 'Panqué marmoleado', category: 'Panqués', price: '$630', description: 'Vainilla y cacao se encuentran en cada rebanada.', emoji: '🍰', tone: 'from-stone-100 to-amber-50' },
];
