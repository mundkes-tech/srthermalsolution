/* All text, products and contact details for the homepage live in this file. */

export const company = {
  name: "S.R. Thermal Solution",
  phone: { label: "+91 8378848736", href: "tel:+918378848736" },
  whatsappNumber: "918378848736",
  whatsapp: "https://wa.me/918378848736",
  brochure:
    "https://srthermalsolution.com/wp-content/uploads/2025/01/sr-thermal-solution-catlog.pdf",
  people: [
    { name: "Rambhau Tarase", phone: "+91 8378848736", href: "tel:+918378848736" },
    { name: "Priya Tarase", phone: "+91 8975966868", href: "tel:+918975966868" },
  ],
  emails: ["srthermal.solution@gmail.com", "srtssales@gmail.com"],
  address: [
    "Gat No. 1544, Sonawane Wasti Road,",
    "Near Vikas Anath Ashram,",
    "Chikhali, Pune 411062,",
    "Maharashtra, India",
  ],
  map: "https://www.google.com/maps/search/?api=1&query=S.R.%20Thermal%20Solution%2C%20Gat%20No%201544%2C%20Sonawane%20Wasti%20Road%2C%20Chikhali%2C%20Pune%20411062",
  /* Add { label, href } entries here once the social addresses are known. The footer shows them automatically. */
  social: [] as { label: string; href: string }[],
};

export const nav = [
  { label: "Products", href: "#products" },
  { label: "Job work", href: "#job-work" },
  { label: "Spare parts", href: "#spare-parts" },
  { label: "Clients", href: "#clients" },
  { label: "News", href: "#news" },
  { label: "Contact", href: "#contact" },
] as const;

export const hero = {
  title: "Gas nitriding furnaces, built in Pune.",
  text: "We manufacture pit-type and horizontal gas nitriding furnaces, supply furnace spare parts and provide complete furnace services.",
  imageAlt:
    "S.R. Thermal Solution horizontal gas nitriding furnace with a yellow front ring and blue frame, on the workshop floor",
} as const;

export const divisions = {
  title: "Heat treatment under one roof",
  text: "One company in Pune for the furnace, the parts that keep it running, the service, and the job work itself.",
  items: [
    {
      id: "manufacturing",
      title: "Furnace manufacturing",
      text: "Pit-type and horizontal gas nitriding furnaces, along with carburizing, hardening, sealed quench, box and tempering furnaces.",
      link: { label: "See all furnaces", href: "#products" },
      image: "/images/products/horizontal-without-retort.png",
      alt: "Drawing of a horizontal gas nitriding furnace without retort",
      fit: "contain",
    },
    {
      id: "trading",
      title: "Heat treatment multi-trading",
      text: "Furnace spare parts and heat treatment equipment from one supplier, including control valves, coolers, pressure gauges and thyristor units.",
      link: { label: "Browse spare parts", href: "#spare-parts" },
      image: "/images/parts/twin-fan-cooler.png",
      alt: "Blue twin-fan cooler",
      fit: "contain",
    },
    {
      id: "job-work",
      title: "Gas nitriding job work",
      text: "Commercial gas nitriding of your components, carried out by our sister company, Nitride Technology.",
      link: { label: "About job work", href: "#job-work" },
      image: "/images/hero/furnace-open.jpg",
      alt: "Open gas nitriding furnace loaded with finished steel parts",
      fit: "cover",
    },
    {
      id: "services",
      title: "Heat treatment services",
      text: "Comprehensive furnace services. Tell us which furnace you run and what it needs.",
      link: { label: "Ask about a service", href: "#quote" },
      image: "/images/hero/workshop.jpg",
      alt: "Gas analyser cabinet beside a furnace in the workshop",
      fit: "cover-right",
    },
  ],
} as const;

export type ProductGroup = "nitriding" | "hardening" | "tempering" | "washing";

export const productFilters: { id: "all" | ProductGroup; label: string }[] = [
  { id: "all", label: "All" },
  { id: "nitriding", label: "Gas nitriding" },
  { id: "hardening", label: "Carburizing and hardening" },
  { id: "tempering", label: "Tempering and box" },
  { id: "washing", label: "Washing" },
];

export type Product = {
  name: string;
  group: ProductGroup;
  image: string;
  /** Background of the drawing, so the tile continues it without an edge. */
  field: string;
  size: "large" | "wide" | "small";
  cover?: boolean;
  /** Drawing is cut at its lower edge, so it sits on the bottom of the tile. */
  bottom?: boolean;
};

export const products: Product[] = [
  { name: "Horizontal gas nitriding furnace with retort", group: "nitriding", image: "horizontal-with-retort", field: "#ebe9eb", size: "large" },
  { name: "Horizontal gas nitriding furnace without retort", group: "nitriding", image: "horizontal-without-retort", field: "#ebe9eb", size: "wide" },
  { name: "Pit type gas nitriding furnace", group: "nitriding", image: "pit-gas-nitriding", field: "#ebe9eb", size: "wide" },
  { name: "Pit type gas carburizing furnace", group: "hardening", image: "pit-carburizing-hardening", field: "#ebe9eb", size: "small" },
  { name: "Pit type hardening furnace", group: "hardening", image: "pit-carburizing-hardening", field: "#ebe9eb", size: "small" },
  { name: "Sealed quench furnace", group: "hardening", image: "sealed-quench", field: "#e0dddf", size: "wide", cover: true },
  { name: "Tempering and preheating furnace", group: "tempering", image: "tempering-preheating", field: "#ebe9eb", size: "wide", bottom: true },
  { name: "Box type furnace", group: "tempering", image: "box-type", field: "#b9bfca", size: "small", cover: true },
  { name: "SQF line washing machine", group: "washing", image: "sqf-washing-machine", field: "#ebe9eb", size: "small" },
];

export const productsIntro = {
  title: "Furnace manufacturing division",
  text: "Horizontal and pit type gas nitriding furnaces, plus machines for carburizing, hardening, tempering, preheating and washing.",
} as const;

export const millivolt = {
  title: "Authorized distributor and partner of Millivolt",
  text: "Ask us for Millivolt instruments for your furnace, along with the furnace itself and its spare parts.",
  product: "Millivolt instruments",
} as const;

export const jobWork = {
  title: "Expert commercial gas nitriding job work",
  text: "Send us your components and have them gas nitrided by our sister company, Nitride Technology.",
  product: "Gas nitriding job work",
} as const;

export const parts = {
  title: "Exporter of industrial furnaces and spare parts",
  text: "Some of the parts we supply for industrial furnaces.",
  items: [
    { name: "Control valves", image: "control-valves", w: 270, h: 308 },
    { name: "Twin-fan cooler", image: "twin-fan-cooler", w: 498, h: 242 },
    { name: "Pressure gauges", image: "pressure-gauges", w: 298, h: 312 },
    { name: "Digipower 2000 digital power thyristor unit", image: "digipower-thyristor", w: 412, h: 350, photo: true },
  ],
} as const;

export const clients = [
  { name: "NRB Bearings", image: "nrb" },
  { name: "Kevian", image: "kevian" },
  { name: "Dana Spicer", image: "dana-spicer" },
  { name: "ZF Steering Gear (India)", image: "zf-india" },
  { name: "Mahindra CIE Automotive", image: "mahindra-cie" },
  { name: "Sigma HTS LLP", image: "sigma-hts" },
  { name: "Indo Schöttle", image: "indo-schottle" },
  { name: "HAL", image: "hal" },
  { name: "Avtec", image: "avtec" },
  { name: "Devgiri Forgings Pvt. Ltd.", image: "devgiri-forgings" },
  { name: "Garware Hi-Tech Films", image: "garware" },
] as const;

export const news = {
  featured: {
    title: "S.R. Thermal Solution at MET & HTS 2026",
    text: "We took part in MET & HTS 2026, the international exhibition and conference for materials engineering technology and heat treatment.",
    facts: [
      { label: "Dates", value: "16 to 18 December 2026" },
      { label: "Venue", value: "CIDCO Exhibition and Convention Centre, Navi Mumbai" },
      { label: "Our stall", value: "C-611" },
    ],
  },
  articles: [
    {
      title: "Gas nitriding job work services in Aurangabad and Mumbai",
      text: "Gas nitriding for surface hardness and longer component life.",
      product: "Gas nitriding job work",
    },
    {
      title: "Gas nitriding job work services in Ahmedabad",
      text: "Surface hardening for Gujarat's industries, with better wear resistance and uniform results.",
      product: "Gas nitriding job work",
    },
  ],
} as const;

/** Everything a visitor can pick in the quote form. */
export const quoteProducts = [
  ...products.map((p) => p.name),
  "Motorized roller table",
  "Furnace spare parts",
  ...parts.items.map((p) => p.name),
  millivolt.product,
  jobWork.product,
  "Furnace service",
];

export const quoteProcesses = [
  "Gas nitriding",
  "Gas carburizing",
  "Hardening",
  "Tempering",
  "Preheating",
  "Not sure yet",
];

export const seo = {
  title: "Gas Nitriding Furnace Manufacturer in India | S.R. Thermal Solution",
  description:
    "S.R. Thermal Solution is a gas nitriding furnace manufacturer in India. Pit-type and horizontal furnaces, furnace spare parts and services from Chikhali, Pune.",
} as const;
