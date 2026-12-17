import { useEffect, useMemo, useRef, useState } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
} from "motion/react";
import {
  ArrowRight,
  Calendar,
  Check,
  Clock,
  Copy,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Minus,
  Moon,
  Navigation,
  Phone,
  Plus,
  Quote,
  SlidersHorizontal,
  Sparkles,
  Star,
  Sun,
  Trash2,
} from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

// ============================================================================
// 1. MANCAFE MEDAN DATA & BILINGUAL CONTENT (ID | EN)
// ============================================================================

type Lang = "id" | "en";
type MenuCategory =
  | "All"
  | "Signature Coffee"
  | "Manual Brew"
  | "Non-Coffee"
  | "Light Bites";
type OptionPreset = "drink" | "food-pastry" | "food-savory";
type DrinkTempChoice = "iced" | "hot";
type SugarChoice = "normal" | "less" | "no";
type IceChoice = "normal" | "less";
type FoodTag =
  | "extra_warm"
  | "separate_jam"
  | "less_spicy"
  | "separate_dip"
  | "extra_crispy";
type VisitIntent = "wfc" | "hangout" | "preorder";
type ArrivalDayMode = "today" | "tomorrow" | "custom";

interface LocalizedText {
  id: string;
  en: string;
}

interface MenuItem {
  id: string;
  name: string;
  category: Exclude<MenuCategory, "All">;
  optionPreset: OptionPreset;
  price: number;
  priceLabel: string;
  description: LocalizedText;
  notes: Record<Lang, string[]>;
  temperature: "Iced" | "Hot" | "Hot / Iced";
}

interface CartEntry {
  quantity: number;
  temp: DrinkTempChoice;
  sugar: SugarChoice;
  ice: IceChoice;
  foodTags: FoodTag[];
  note: string;
}

interface HighlightPillar {
  id: string;
  number: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  description: LocalizedText;
  morningAtmosphere: LocalizedText;
  eveningAtmosphere: LocalizedText;
  metaBadge: LocalizedText;
  amenities: Record<Lang, string[]>;
  morningImageUrl: string;
  eveningImageUrl: string;
}

interface GoogleReview {
  id: string;
  author: string;
  meta: LocalizedText;
  rating: number;
  date: LocalizedText;
  quote: LocalizedText;
}

interface CoffeeRipple {
  id: number;
  x: number;
  y: number;
  isLight: boolean;
}

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

const MANCAFE_INFO = {
  brandName: "ManCafe.",
  legalName: "CV. Mandiri Kopi & Man Cafe",
  address:
    "Jl. Alumunium I No.25, Tj. Mulia, Kec. Medan Deli, Kota Medan, Sumatera Utara 20241",
  shortAddress: "Jl. Alumunium I No.25, Medan Deli",
  coordinates: {
    lat: 3.6395948,
    lng: 98.6771897,
    label: "3.6395948, 98.6771897",
  },
  plusCode: "JMQH+R6 Medan Deli",
  phoneDisplay: "+62 821-6654-2604",
  whatsappNumber: "6282166542604",
  website: "mancafe.id",
  openingHours: {
    id: "Setiap Hari: 09:00 – 23:00 WIB",
    en: "Daily: 09:00 AM – 11:00 PM WIB",
  },
  googleMapsUrl: "https://maps.app.goo.gl/CE6XzXtvDt6RYuMM9",
  socials: {
    instagram: "@mancafe.indonesia",
    instagramUrl: "https://www.instagram.com/mancafe.indonesia/",
    facebook: "mandiri.kopi.9",
    facebookUrl: "https://www.facebook.com/mandiri.kopi.9",
    gmail: "mandirikupi@gmail.com",
  },
};

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1800&q=85";

const HERO_FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=1800&q=85";

const UI_COPY = {
  id: {
    nav: {
      home: "Beranda",
      highlights: "Keunggulan",
      menu: "Menu",
      reviews: "Ulasan",
      visit: "Lokasi",
      reserve: "Reservasi",
      orderPrefix: "Pesan",
      langAria: "Pilih bahasa",
    },
    hero: {
      eyebrow: "Selamat Datang di ManCafe",
      title: "Kopi Hangat, Ruang Tenang.",
      subtitle:
        "Kedai kopi lingkungan di Medan Deli—dirancang untuk seduhan santai, sesi kerja dengan laptop, maupun ngobrol hingga larut malam.",
      ctaPrimary: "Reservasi Meja",
      ctaSecondary: "Lihat Keunggulan",
    },
    highlights: {
      title: "Dirancang untuk kenyamanan, kemudahan, dan betah berlama-lama.",
      dayMeta: "09:00 – 16:00 WIB • Cahaya Alami",
      nightMeta: "17:00 – 23:00 WIB • Lampu Hangat",
      dayBtn: "Pagi / Siang",
      nightBtn: "Sore / Malam",
      dayBadge: "Siang Hari",
      nightBadge: "Suasana Malam",
      selected: "Dipilih",
      viewDetails: "Lihat Detail",
    },
    menu: {
      title: "Pilihan Menu ManCafe",
      notesPrefix: "Catatan rasa",
      add: "Tambah",
      customize: "Atur",
      hideCustomize: "Tutup",
      tempLabel: "Suhu",
      sugarLabel: "Gula",
      iceLabel: "Es",
      foodOptLabel: "Permintaan Cepat",
      noteLabel: "Catatan Singkat (Opsional)",
      notePlaceholder: "Contoh: pisah sedotan, jangan terlalu kental...",
      tempIced: "Dingin",
      tempHot: "Panas",
      tempBoth: "Panas / Dingin",
      sugarNormal: "Normal Sugar",
      sugarLess: "Less Sugar",
      sugarNo: "No Sugar",
      iceNormal: "Normal Ice",
      iceLess: "Less Ice",
      foodTags: {
        extra_warm: "Hangat Ekstra",
        separate_jam: "Selai Dipisah",
        less_spicy: "Tidak Terlalu Pedas",
        separate_dip: "Sambal Dipisah",
        extra_crispy: "Ekstra Renyah",
      } as Record<FoodTag, string>,
      categories: {
        All: "Semua",
        "Signature Coffee": "Kopi Signature",
        "Manual Brew": "Manual Brew",
        "Non-Coffee": "Non-Kopi",
        "Light Bites": "Camilan",
      } as Record<MenuCategory, string>,
      noteWaPrefix: "Catatan",
    },
    reviews: {
      eyebrow: "Ulasan Google Maps",
      title: "Cerita dari Pengunjung",
      subtitle:
        "Kesan asli dari pelanggan yang pernah singgah dan menghabiskan waktu di ManCafe Medan Deli.",
      cta: "Lihat / Tulis Ulasan di Google Maps",
    },
    banner: {
      title: "Siap mampir ke ManCafe di Medan Deli?",
      subtitle:
        "Reservasi meja ramah kerja atau kirim catatan pesanan lebih dulu lewat WhatsApp.",
      cta: "Lihat Lokasi Kami",
    },
    contact: {
      phone: "Telepon & WhatsApp",
      hours: "Jam Buka",
      address: "Alamat Medan Deli",
    },
    visit: {
      coordinates: "Koordinat",
      googleMaps: "Google Maps",
      copyAddress: "Salin Alamat",
      copied: "Tersalin",
      waEyebrow: "Reservasi Cepat WhatsApp",
      waTitle: "Pesan Meja dalam Hitungan Detik",
      intents: {
        wfc: "Meja WFC",
        hangout: "Nongkrong",
        preorder: "Pre-Order",
      } as Record<VisitIntent, string>,
      partyLabel: "Jumlah Tamu",
      guests: ["1 Orang", "2 Orang", "3 – 4 Orang", "5+ Orang"],
      arrivalLabel: "Hari & Jam Kedatangan",
      openShort: "Buka 09:00 – 23:00 WIB",
      days: {
        today: "Hari Ini",
        tomorrow: "Besok",
        custom: "Pilih Tanggal",
      } as Record<ArrivalDayMode, string>,
      nameLabel: "Nama Kamu (Opsional)",
      namePlaceholder: "Masukkan nama kamu...",
      selectedItemsPrefix: "Menu Dipilih",
      typesUnit: "jenis",
      clear: "Hapus",
      sendWa: "Kirim via WhatsApp",
      guestFallback: "Tamu ManCafe",
      waHello: "Halo *ManCafe Medan* 👋",
      waIntro: (guest: string, intentLabel: string) =>
        `Saya *${guest}* ingin mengajukan *${intentLabel}*:`,
      waIntentLabels: {
        wfc: "Reservasi Meja WFC",
        hangout: "Reservasi Meja Nongkrong",
        preorder: "Pre-Order Ambil di Tempat",
      } as Record<VisitIntent, string>,
      waGuests: "Tamu",
      waArrival: "Kedatangan",
      waMenuHeader: "*Menu Pilihan:*",
      waTotal: "Est. Total",
      waClosing: "Mohon konfirmasi ketersediaannya. Terima kasih!",
      dateLocale: "id-ID",
    },
    floatingBar: {
      itemUnit: "item",
      continue: "Lanjut Reservasi",
    },
    footer: {
      tagline:
        "Kedai kopi lingkungan di Medan Deli untuk seduhan santai, sesi kerja fokus, dan ngobrol hingga malam.",
      navTitle: "Navigasi",
      visitTitle: "Kunjungi Kami",
      navMenu: "Pilihan Menu",
      navVisit: "Lokasi & Reservasi",
      rights: "Hak cipta dilindungi.",
      city: "Medan Deli, Sumatera Utara",
    },
  },
  en: {
    nav: {
      home: "Home",
      highlights: "Highlights",
      menu: "Menu",
      reviews: "Reviews",
      visit: "Visit",
      reserve: "Reserve Table",
      orderPrefix: "Order",
      langAria: "Select language",
    },
    hero: {
      eyebrow: "Welcome to ManCafe",
      title: "Warm Brews, Quiet Spaces.",
      subtitle:
        "A welcoming neighborhood coffee house in Medan Deli—crafted for unhurried brews, focused laptop sessions, or late-evening catch-ups.",
      ctaPrimary: "Reserve a Table",
      ctaSecondary: "Explore Highlights",
    },
    highlights: {
      title: "Built around comfort, convenience, and unhurried stays.",
      dayMeta: "09:00 AM – 04:00 PM • Natural Daylight",
      nightMeta: "05:00 PM – 11:00 PM • Warm Pendant Glow",
      dayBtn: "Morning / Day",
      nightBtn: "Evening / Night",
      dayBadge: "Daylight",
      nightBadge: "Night Ambience",
      selected: "Selected",
      viewDetails: "View Details",
    },
    menu: {
      title: "ManCafe Signature Selection",
      notesPrefix: "Notes",
      add: "Add",
      customize: "Customize",
      hideCustomize: "Hide",
      tempLabel: "Temp",
      sugarLabel: "Sugar",
      iceLabel: "Ice",
      foodOptLabel: "Quick Options",
      noteLabel: "Short Note (Optional)",
      notePlaceholder: "e.g., separate straw, less foam...",
      tempIced: "Iced",
      tempHot: "Hot",
      tempBoth: "Hot / Iced",
      sugarNormal: "Normal Sugar",
      sugarLess: "Less Sugar",
      sugarNo: "No Sugar",
      iceNormal: "Normal Ice",
      iceLess: "Less Ice",
      foodTags: {
        extra_warm: "Extra Warm",
        separate_jam: "Separate Jam",
        less_spicy: "Less Spicy",
        separate_dip: "Separate Dip",
        extra_crispy: "Extra Crispy",
      } as Record<FoodTag, string>,
      categories: {
        All: "All",
        "Signature Coffee": "Signature Coffee",
        "Manual Brew": "Manual Brew",
        "Non-Coffee": "Non-Coffee",
        "Light Bites": "Light Bites",
      } as Record<MenuCategory, string>,
      noteWaPrefix: "Note",
    },
    reviews: {
      eyebrow: "Google Maps Reviews",
      title: "Stories from Our Guests",
      subtitle:
        "Real impressions from visitors who stopped by and spent time at ManCafe Medan Deli.",
      cta: "Read / Write a Review on Google Maps",
    },
    banner: {
      title: "Ready to visit ManCafe in Medan Deli?",
      subtitle:
        "Reserve a work-friendly table or send your order notes ahead via WhatsApp.",
      cta: "Find Our Location",
    },
    contact: {
      phone: "Phone & WhatsApp",
      hours: "Opening Hours",
      address: "Medan Deli Address",
    },
    visit: {
      coordinates: "Coordinates",
      googleMaps: "Google Maps",
      copyAddress: "Copy Address",
      copied: "Copied",
      waEyebrow: "Quick WhatsApp Reservation",
      waTitle: "Book a Table in Seconds",
      intents: {
        wfc: "WFC Table",
        hangout: "Hangout",
        preorder: "Pre-Order",
      } as Record<VisitIntent, string>,
      partyLabel: "Party Size",
      guests: ["1 Guest", "2 Guests", "3 – 4 Guests", "5+ Guests"],
      arrivalLabel: "Arrival Day & Time",
      openShort: "Open 09:00 – 23:00 WIB",
      days: {
        today: "Today",
        tomorrow: "Tomorrow",
        custom: "Pick Date",
      } as Record<ArrivalDayMode, string>,
      nameLabel: "Your Name (Optional)",
      namePlaceholder: "Enter your name...",
      selectedItemsPrefix: "Selected Items",
      typesUnit: "types",
      clear: "Clear",
      sendWa: "Send via WhatsApp",
      guestFallback: "ManCafe Guest",
      waHello: "Hello *ManCafe Medan* 👋",
      waIntro: (guest: string, intentLabel: string) =>
        `I'm *${guest}* and would like to request a *${intentLabel}*:`,
      waIntentLabels: {
        wfc: "WFC / Work Table Reservation",
        hangout: "Casual Table Reservation",
        preorder: "Pickup Pre-Order",
      } as Record<VisitIntent, string>,
      waGuests: "Guests",
      waArrival: "Arrival",
      waMenuHeader: "*Selected Menu:*",
      waTotal: "Est. Total",
      waClosing: "Please confirm availability. Thank you!",
      dateLocale: "en-GB",
    },
    floatingBar: {
      itemUnit: "items",
      continue: "Reserve Now",
    },
    footer: {
      tagline:
        "A neighborhood specialty coffee house in Medan Deli built for unhurried brews, work sessions, and late-night catch-ups.",
      navTitle: "Navigation",
      visitTitle: "Visit Us",
      navMenu: "Menu Selection",
      navVisit: "Location & Booking",
      rights: "All rights reserved.",
      city: "Medan Deli, North Sumatra",
    },
  },
} as const;

const HIGHLIGHT_PILLARS: HighlightPillar[] = [
  {
    id: "work-study-friendly",
    number: "01",
    title: {
      id: "Nyaman untuk Kerja & Belajar",
      en: "Work & Study Friendly",
    },
    subtitle: {
      id: "Produktif & Terkoneksi",
      en: "Productive & Connected",
    },
    description: {
      id: "Meja luas dengan Wi-Fi stabil, stop kontak yang mudah dijangkau, dan ruangan ber-AC sejuk—pas untuk kerja laptop, belajar, atau rapat santai.",
      en: "Spacious tables with fast Wi-Fi, easy-to-reach power outlets, and cool air conditioning—made for comfortable laptop work, studying, or casual meetings.",
    },
    morningAtmosphere: {
      id: "Cahaya pagi alami dan suasana tenang—cocok untuk menyelesaikan pekerjaan sambil menikmati cangkir kopi pertama.",
      en: "Natural morning light and a calm atmosphere—great for getting work done over your first cup of coffee.",
    },
    eveningAtmosphere: {
      id: "Lampu gantung bernuansa hangat menjaga fokus sepanjang malam tanpa membuat mata cepat lelah.",
      en: "Soft, warm pendant lighting keeps you focused through the evening without straining your eyes.",
    },
    metaBadge: {
      id: "Wi-Fi & Stop Kontak",
      en: "Wi-Fi & Power Outlets",
    },
    amenities: {
      id: ["Wi-Fi Stabil", "Stop Kontak Terjangkau", "Ruangan Ber-AC Sejuk"],
      en: ["Stable Wi-Fi", "Accessible Power Outlets", "Cool Air Conditioning"],
    },
    morningImageUrl:
      "https://images.unsplash.com/photo-1521017432531-fbd92d768814?auto=format&fit=crop&w=1000&q=85",
    eveningImageUrl:
      "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1000&q=85",
  },
  {
    id: "open-till-late",
    number: "02",
    title: {
      id: "Buka Sampai Malam",
      en: "Open Till Late",
    },
    subtitle: {
      id: "09:00 – 23:00 WIB",
      en: "09:00 AM – 11:00 PM WIB",
    },
    description: {
      id: "Baik untuk mampir espresso pagi cepat maupun santai bersama teman sepulang kerja, kami buka setiap hari pukul 09:00 sampai 23:00 WIB.",
      en: "Whether you stop by for a quick morning espresso or hang out with friends after work, we are open daily from 9:00 AM to 11:00 PM so you never feel rushed.",
    },
    morningAtmosphere: {
      id: "Mulai harimu dengan santai sejak pukul 09:00 pagi bersama seduhan segar dan camilan hangat.",
      en: "Start your day at an easy pace from 9:00 AM with freshly brewed coffee and light breakfast bites.",
    },
    eveningAtmosphere: {
      id: "Lampu malam yang hangat menciptakan suasana nyaman untuk bersantai dan bercerita sampai pukul 23:00.",
      en: "Cozy evening lights create a relaxed space to unwind and catch up with friends until 11:00 PM.",
    },
    metaBadge: {
      id: "14 Jam Setiap Hari",
      en: "14 Hours Daily",
    },
    amenities: {
      id: [
        "Buka 09:00 – 23:00 WIB",
        "Duduk Tanpa Terburu",
        "Dine-In & Takeaway",
      ],
      en: [
        "Open Daily 9 AM – 11 PM",
        "Unhurried Seating",
        "Dine-In & Takeaway",
      ],
    },
    morningImageUrl:
      "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1000&q=85",
    eveningImageUrl:
      "https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=1000&q=85",
  },
  {
    id: "easy-access-parking",
    number: "03",
    title: {
      id: "Akses & Parkir Mudah",
      en: "Easy Access & Parking",
    },
    subtitle: {
      id: "Lokasi Strategis Medan Deli",
      en: "Strategic Medan Deli Spot",
    },
    description: {
      id: "Berada tepat di Jl. Alumunium I, Tanjung Mulia, Medan Deli, dengan akses jalan utama langsung dan area parkir nyaman untuk motor maupun mobil.",
      en: "Located right on Jl. Alumunium I in Tanjung Mulia, Medan Deli, with direct main-road access and convenient parking for both motorcycles and cars.",
    },
    morningAtmosphere: {
      id: "Akses langsung di tepi Jl. Alumunium I memudahkan mampir beli kopi atau sarapan di pagi hari.",
      en: "Convenient roadside access on Jl. Alumunium I makes morning coffee runs and breakfast stops effortless.",
    },
    eveningAtmosphere: {
      id: "Fasad toko terang dan parkir mudah membuat janji temu malam di Medan Deli terasa praktis.",
      en: "A well-lit storefront and easy parking make evening meetups in Medan Deli simple and stress-free.",
    },
    metaBadge: {
      id: "Jl. Alumunium I, Medan Deli",
      en: "Jl. Alumunium I, Medan Deli",
    },
    amenities: {
      id: ["Akses Jalan Utama", "Parkir Motor & Mobil", "Pusat Medan Deli"],
      en: ["Easy Roadside Access", "Convenient Parking", "Central Medan Deli"],
    },
    morningImageUrl:
      "https://images.unsplash.com/photo-1559925393-8be0ec4767c8?auto=format&fit=crop&w=1000&q=85",
    eveningImageUrl:
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1000&q=85",
  },
];

const MENU_ITEMS: MenuItem[] = [
  {
    id: "mandiri-palm-latte",
    name: "ManCafe Palm Sugar Signature",
    category: "Signature Coffee",
    optionPreset: "drink",
    price: 28000,
    priceLabel: "IDR 28K",
    description: {
      id: "Double shot house-blend Arabika Sumatera dipadu susu segar dingin dan racikan gula aren organik yang harum.",
      en: "Double shot of Sumatran Arabica house-blend with chilled fresh milk and aromatic organic palm sugar reduction.",
    },
    notes: {
      id: ["Gula Aren Karamel", "Creamy", "Asam Rendah"],
      en: ["Caramel Palm Sugar", "Creamy", "Low Acidity"],
    },
    temperature: "Iced",
  },
  {
    id: "white-bar-cortado",
    name: "White Bar Piccolo / Cortado",
    category: "Signature Coffee",
    optionPreset: "drink",
    price: 26000,
    priceLabel: "IDR 26K",
    description: {
      id: "Perbandingan seimbang antara ristretto pekat dan susu kukus lembut dengan sentuhan cokelat gelap serta hazelnut.",
      en: "A balanced ratio of rich ristretto and velvety steamed milk, highlighting dark chocolate and roasted hazelnut notes.",
    },
    notes: {
      id: ["Cokelat Gelap", "Hazelnut Panggang", "Halus"],
      en: ["Dark Chocolate", "Roasted Hazelnut", "Silky"],
    },
    temperature: "Hot",
  },
  {
    id: "sumatra-v60",
    name: "Manual Brew V60 — Karo / Gayo",
    category: "Manual Brew",
    optionPreset: "drink",
    price: 32000,
    priceLabel: "IDR 32K",
    description: {
      id: "Diseduh manual per cangkir untuk menonjolkan kesegaran buah tropis, rempah lembut, dan akhir rasa manis bersih.",
      en: "Hand-poured per cup to extract bright tropical fruit clarity, subtle spice, and a clean, sweet finish.",
    },
    notes: {
      id: ["Kulit Jeruk", "Gula Cokelat", "Clean Finish"],
      en: ["Citrus Peel", "Brown Sugar", "Clean Finish"],
    },
    temperature: "Hot / Iced",
  },
  {
    id: "japanese-iced-coffee",
    name: "Japanese Iced Pour-Over",
    category: "Manual Brew",
    optionPreset: "drink",
    price: 34000,
    priceLabel: "IDR 34K",
    description: {
      id: "Ekstraksi panas yang langsung jatuh di atas es kristal untuk mengunci aroma bunga tanpa meninggalkan pahit berlebih.",
      en: "Hot extraction brewed directly over crystal ice to lock in delicate floral aromatics without lingering bitterness.",
    },
    notes: {
      id: ["Floral", "Berry", "Segar & Ringan"],
      en: ["Floral", "Berry", "Crisp & Bright"],
    },
    temperature: "Iced",
  },
  {
    id: "ceremonial-matcha",
    name: "Uji Matcha Oat Latte",
    category: "Non-Coffee",
    optionPreset: "drink",
    price: 33000,
    priceLabel: "IDR 33K",
    description: {
      id: "Matcha Uji ceremonial yang dikocok manual dengan bamboo chasen lalu dipadukan susu oat yang creamy.",
      en: "Ceremonial-grade Uji matcha whisked by hand with a bamboo chasen and folded into creamy oat milk.",
    },
    notes: {
      id: ["Umami", "Creamy", "Earthy Manis"],
      en: ["Umami", "Creamy", "Earthy Sweet"],
    },
    temperature: "Hot / Iced",
  },
  {
    id: "cascara-spiced-tonic",
    name: "Cascara & Lemon Herb Cooler",
    category: "Non-Coffee",
    optionPreset: "drink",
    price: 27000,
    priceLabel: "IDR 27K",
    description: {
      id: "Seduhan kulit ceri kopi kering yang dipadu perasan lemon segar dan air soda dingin yang menyegarkan.",
      en: "Sun-dried coffee cherry husk infusion balanced with fresh-squeezed lemon and crisp sparkling water.",
    },
    notes: {
      id: ["Asam Jawa", "Lemon Segar", "Bersoda"],
      en: ["Tamarind", "Zesty Lemon", "Sparkling"],
    },
    temperature: "Iced",
  },
  {
    id: "butter-croissant-kaya",
    name: "Warm Croissant & Medan Kaya",
    category: "Light Bites",
    optionPreset: "food-pastry",
    price: 29000,
    priceLabel: "IDR 29K",
    description: {
      id: "Croissant mentega berlapis yang dipanggang hangat saat dipesan dan disajikan bersama selai srikaya pandan rumahan.",
      en: "Flaky, layered butter croissant baked warm to order and served with house-made pandan coconut jam.",
    },
    notes: {
      id: ["Mentega Renyah", "Srikaya Pandan", "Hangat"],
      en: ["Flaky Butter", "Pandan Kaya", "Warm"],
    },
    temperature: "Hot",
  },
  {
    id: "truffle-cassava-fries",
    name: "Garlic Cassava & Roa Chili",
    category: "Light Bites",
    optionPreset: "food-savory",
    price: 25000,
    priceLabel: "IDR 25K",
    description: {
      id: "Singkong lembut di dalam dan renyah di luar dengan bumbu bawang putih harum, lengkap dengan cocolan sambal asap.",
      en: "Tender-inside, crisp-outside golden cassava seasoned with aromatic garlic and served with smoky chili dip.",
    },
    notes: {
      id: ["Gurih Bawang", "Renyah di Luar", "Porsi Sharing"],
      en: ["Savory Garlic", "Crispy Outside", "Sharing"],
    },
    temperature: "Hot",
  },
];

// Ulasan asli dari Google Maps ManCafe
const GOOGLE_REVIEWS: GoogleReview[] = [
  {
    id: "joditya-ruben-nadeak",
    author: "Joditya Ruben Nadeak",
    meta: {
      id: "Local Guide · 194 ulasan",
      en: "Local Guide · 194 reviews",
    },
    rating: 5,
    date: {
      id: "4 bulan lalu",
      en: "4 months ago",
    },
    quote: {
      id: "Mantap kopinya, makanannya juga top. Tempatnya enak buat ngumpul²",
      en: "Great coffee, and the food is top-notch too. Nice place to hang out.",
    },
  },
  {
    id: "rini-endang",
    author: "Rini Endang",
    meta: {
      id: "3 ulasan · 4 foto",
      en: "3 reviews · 4 photos",
    },
    rating: 5,
    date: {
      id: "3 bulan lalu",
      en: "3 months ago",
    },
    quote: {
      id: "menu makanan disini enak² dan termasuk murah utk level cafe. best seller menrt aku mitiaw, ayam geprek, pisang goreng coklat dll cak Kelen tes laa kl kesana.",
      en: "The food menu here is really tasty and quite affordable for a café. My best-seller picks are mitiaw, ayam geprek, chocolate fried banana, and more—definitely give them a try when you visit.",
    },
  },
  {
    id: "ismail-marzuki",
    author: "Ismail Marzuki",
    meta: {
      id: "Local Guide · 65 ulasan",
      en: "Local Guide · 65 reviews",
    },
    rating: 5,
    date: {
      id: "Diedit setahun lalu",
      en: "Edited a year ago",
    },
    quote: {
      id: "tempat nya cozy dan keren untuk ngopi, jual biji kopi panggang spesialty juga dengan harga yang terjangkau.. buat coffee lovers cocok nih",
      en: "Cozy and cool spot to grab coffee, and they also sell specialty roasted coffee beans at affordable prices. Great fit for coffee lovers.",
    },
  },
];

const CATEGORIES: MenuCategory[] = [
  "All",
  "Signature Coffee",
  "Manual Brew",
  "Non-Coffee",
  "Light Bites",
];

const QUICK_CLOCK_SLOTS = ["11:00", "15:00", "19:30", "21:00"];

function createDefaultCartEntry(item: MenuItem): CartEntry {
  return {
    quantity: 1,
    temp: item.temperature === "Hot" ? "hot" : "iced",
    sugar: "normal",
    ice: "normal",
    foodTags: [],
    note: "",
  };
}

function getTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getPlus30MinsClock(): string {
  const target = new Date(Date.now() + 30 * 60 * 1000);
  const hours = String(target.getHours()).padStart(2, "0");
  const minutes = String(target.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

function formatCompactK(price: number): string {
  const k = price / 1000;
  return `IDR ${Number.isInteger(k) ? k : k.toFixed(1)}K`;
}

function formatEntrySpecs(
  item: MenuItem,
  entry: CartEntry,
  lang: Lang,
): string {
  const tMenu = UI_COPY[lang].menu;
  const parts: string[] = [];

  if (item.optionPreset === "drink") {
    if (item.temperature === "Hot / Iced") {
      parts.push(entry.temp === "iced" ? tMenu.tempIced : tMenu.tempHot);
    }
    const sugarLabel =
      entry.sugar === "less"
        ? tMenu.sugarLess
        : entry.sugar === "no"
          ? tMenu.sugarNo
          : tMenu.sugarNormal;
    parts.push(sugarLabel);

    const isServedIced =
      item.temperature === "Iced" ||
      (item.temperature === "Hot / Iced" && entry.temp === "iced");
    if (isServedIced) {
      parts.push(entry.ice === "less" ? tMenu.iceLess : tMenu.iceNormal);
    }
  } else {
    entry.foodTags.forEach((tag) => {
      parts.push(tMenu.foodTags[tag]);
    });
  }

  const trimmedNote = entry.note.trim();
  const specsStr = parts.join(", ");
  if (specsStr && trimmedNote) {
    return `${specsStr} | ${tMenu.noteWaPrefix}: ${trimmedNote}`;
  }
  if (trimmedNote) {
    return `${tMenu.noteWaPrefix}: ${trimmedNote}`;
  }
  return specsStr;
}

function getTempDisplay(temp: MenuItem["temperature"], lang: Lang): string {
  const tMenu = UI_COPY[lang].menu;
  if (temp === "Iced") return tMenu.tempIced;
  if (temp === "Hot") return tMenu.tempHot;
  return tMenu.tempBoth;
}

function detectLightSurface(el: Element | null): boolean {
  let node: Element | null = el;
  while (node && node !== document.documentElement) {
    if (node instanceof HTMLElement && node.dataset.cursorTheme) {
      return node.dataset.cursorTheme === "light";
    }
    const bg = window.getComputedStyle(node).backgroundColor;
    const match = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
    if (match) {
      const alpha = match[4] !== undefined ? parseFloat(match[4]) : 1;
      if (alpha >= 0.55) {
        const r = Number(match[1]);
        const g = Number(match[2]);
        const b = Number(match[3]);
        const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        return luminance > 0.6;
      }
    }
    node = node.parentElement;
  }
  return false;
}

// ============================================================================
// 2. HIGH-CRAFT ROASTED ARABICA BEAN SVG + CENTERED CROSSHAIR + GLOBAL GLOW
// ============================================================================

function CoffeeBeanIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 132"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <clipPath id="mc-bean-clip">
          <path d="M49.5 10.5 C43.5 7 34 8.5 25 16.5 C13.5 27 8.5 46 8.5 67 C8.5 89 14.5 107 26.5 117.5 C35 124.5 43.5 125 49.5 121.8 C55 125 64 124.5 73 117 C85.5 106 91.5 88 91.5 65 C91.5 44 85 26 73 16 C63.5 8 55 7 49.5 10.5 Z" />
        </clipPath>

        <radialGradient id="mc-bean-left-grad" cx="28%" cy="38%" r="64%">
          <stop offset="0%" stopColor="#CC8958" />
          <stop offset="28%" stopColor="#A56035" />
          <stop offset="62%" stopColor="#6B361B" />
          <stop offset="88%" stopColor="#3B190B" />
          <stop offset="100%" stopColor="#210C05" />
        </radialGradient>

        <radialGradient id="mc-bean-right-grad" cx="72%" cy="42%" r="60%">
          <stop offset="0%" stopColor="#B87446" />
          <stop offset="32%" stopColor="#8A4B27" />
          <stop offset="66%" stopColor="#562813" />
          <stop offset="90%" stopColor="#321409" />
          <stop offset="100%" stopColor="#1B0A04" />
        </radialGradient>

        <radialGradient id="mc-bean-oil-sheen" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F0C298" stopOpacity="0.46" />
          <stop offset="52%" stopColor="#CF8E5B" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#CF8E5B" stopOpacity="0" />
        </radialGradient>

        <linearGradient
          id="mc-bean-rim-right"
          x1="0%"
          y1="0%"
          x2="100%"
          y2="0%"
        >
          <stop offset="0%" stopColor="#D7996B" stopOpacity="0" />
          <stop offset="100%" stopColor="#D7996B" stopOpacity="0.34" />
        </linearGradient>

        <linearGradient
          id="mc-bean-chaff-grad"
          x1="0%"
          y1="0%"
          x2="0%"
          y2="100%"
        >
          <stop offset="0%" stopColor="#7A3E14" stopOpacity="0.1" />
          <stop offset="18%" stopColor="#C98033" stopOpacity="0.92" />
          <stop offset="48%" stopColor="#F0B860" stopOpacity="0.98" />
          <stop offset="76%" stopColor="#BA6B22" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#5B2B0E" stopOpacity="0.1" />
        </linearGradient>

        <radialGradient id="mc-bean-vignette" cx="50%" cy="48%" r="54%">
          <stop offset="62%" stopColor="#1A0903" stopOpacity="0" />
          <stop offset="88%" stopColor="#180702" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#110401" stopOpacity="0.78" />
        </radialGradient>
      </defs>

      <path
        d="M49.5 10.5 C43.5 7 34 8.5 25 16.5 C13.5 27 8.5 46 8.5 67 C8.5 89 14.5 107 26.5 117.5 C35 124.5 43.5 125 49.5 121.8 C55 125 64 124.5 73 117 C85.5 106 91.5 88 91.5 65 C91.5 44 85 26 73 16 C63.5 8 55 7 49.5 10.5 Z"
        fill="#220D05"
      />

      <g clipPath="url(#mc-bean-clip)">
        <path
          d="M51 0 L51 9 C47.5 22 44.5 36 45 50 C45.5 62 48 70 48.6 81 C49.2 92 48 106 48.2 123 L48.2 132 L0 132 L0 0 Z"
          fill="url(#mc-bean-left-grad)"
        />
        <path
          d="M50 0 L50 9 C51.2 21 51.6 33 52.4 46 C53.4 58 55 69 54.4 82 C53.6 97 50.4 113 48 123 L48 132 L100 132 L100 0 Z"
          fill="url(#mc-bean-right-grad)"
        />

        <ellipse
          cx="28.5"
          cy="47"
          rx="14"
          ry="31"
          transform="rotate(-9 28.5 47)"
          fill="url(#mc-bean-oil-sheen)"
        />
        <ellipse
          cx="73.5"
          cy="51"
          rx="10"
          ry="27"
          transform="rotate(9 73.5 51)"
          fill="url(#mc-bean-oil-sheen)"
          opacity="0.62"
        />

        <path
          d="M78 24 C87 40 88 68 81 94 C77 104 72 111 68 114"
          stroke="url(#mc-bean-rim-right)"
          strokeWidth="4.2"
          strokeLinecap="round"
        />

        <g strokeLinecap="round" fill="none">
          <path
            d="M17 36 C25 33.5 33 35 40 38.5"
            stroke="#361608"
            strokeWidth="1.6"
            opacity="0.34"
          />
          <path
            d="M17 37.8 C25 35.3 33 36.8 40 40.3"
            stroke="#D7996B"
            strokeWidth="0.9"
            opacity="0.22"
          />
          <path
            d="M12.5 57 C21.5 54 31.5 56 41 60"
            stroke="#311307"
            strokeWidth="2.1"
            opacity="0.4"
          />
          <path
            d="M12.5 59.1 C21.5 56.1 31.5 58.1 41 62.1"
            stroke="#CE9060"
            strokeWidth="0.95"
            opacity="0.22"
          />
          <path
            d="M14 77 C23 74.5 32.5 76.5 42 80"
            stroke="#301207"
            strokeWidth="1.8"
            opacity="0.36"
          />
          <path
            d="M14 78.8 C23 76.3 32.5 78.3 42 81.8"
            stroke="#C98856"
            strokeWidth="0.85"
            opacity="0.18"
          />
          <path
            d="M20 97 C28.5 95 36 96.5 42.5 99.5"
            stroke="#2B1006"
            strokeWidth="1.5"
            opacity="0.3"
          />

          <path
            d="M60 39 C68 36 76 37 83.5 41"
            stroke="#321408"
            strokeWidth="1.5"
            opacity="0.32"
          />
          <path
            d="M60 61 C69 58 78.5 60 86.5 64"
            stroke="#2C1106"
            strokeWidth="1.9"
            opacity="0.38"
          />
          <path
            d="M60 62.9 C69 59.9 78.5 61.9 86.5 65.9"
            stroke="#C98856"
            strokeWidth="0.85"
            opacity="0.18"
          />
          <path
            d="M59 83 C67.5 81 76 82.5 83.5 86"
            stroke="#2A1006"
            strokeWidth="1.6"
            opacity="0.34"
          />
          <path
            d="M58 101 C65.5 99.5 72 100.5 77 103.5"
            stroke="#240D05"
            strokeWidth="1.4"
            opacity="0.28"
          />
        </g>

        <g opacity="0.28">
          <ellipse cx="26" cy="48" rx="1.4" ry="0.9" fill="#461E0D" />
          <ellipse cx="33" cy="69" rx="1.2" ry="0.8" fill="#461E0D" />
          <ellipse cx="22" cy="83" rx="1.5" ry="0.9" fill="#3B180A" />
          <ellipse
            cx="34"
            cy="30"
            rx="1.1"
            ry="0.7"
            fill="#E3AA79"
            opacity="0.7"
          />
          <ellipse
            cx="25"
            cy="63"
            rx="1.0"
            ry="0.65"
            fill="#E3AA79"
            opacity="0.65"
          />
          <ellipse cx="67" cy="47" rx="1.2" ry="0.8" fill="#3B180A" />
          <ellipse cx="75" cy="72" rx="1.5" ry="0.9" fill="#341408" />
          <ellipse cx="68" cy="91" rx="1.3" ry="0.8" fill="#2E1107" />
          <ellipse
            cx="71"
            cy="34"
            rx="1.1"
            ry="0.65"
            fill="#D99C6B"
            opacity="0.6"
          />
        </g>

        <path
          d="M50.5 9 C46.5 28 45.5 48 49.5 66 C53.5 84 50.5 103 48.2 123"
          stroke="#1D0903"
          strokeWidth="12.5"
          strokeLinecap="round"
          opacity="0.52"
        />

        <path
          d="M50.5 9.5 C47.6 22 44.2 36 44.8 50 C45.4 62 47.6 70 48.3 81 C48.9 92 47.8 106 48 122.5 C50.4 113 53.8 97 54.6 82 C55.4 69 53.4 58 52.4 46 C51.6 33 51.4 20 50.5 9.5 Z"
          fill="#0E0401"
        />

        <path
          d="M50.2 21 L48.3 31 L50.4 39 L47.4 49 L50.8 59 L48.9 69 L51.6 79 L49.4 90 L50.9 101 L48.6 111 L49.8 103 L52.4 91 L51.2 80 L53.1 69 L51.1 58 L52.2 48 L50.3 38 L51.4 29 Z"
          fill="url(#mc-bean-chaff-grad)"
          opacity="0.94"
        />
        <path
          d="M50 24 L49.2 36 L50.8 46 L49.3 58 L51.5 70 L50.1 82 L51.2 94 L49.5 107"
          stroke="#F7CE7E"
          strokeWidth="1.05"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.72"
        />

        <path
          d="M46.2 15 C42.8 32 42.6 50 45.2 66 C47.2 80 45.2 97 44.8 115"
          stroke="#DE9F6D"
          strokeWidth="1.25"
          strokeLinecap="round"
          opacity="0.46"
        />
        <path
          d="M54.8 16 C52.8 33 54.4 51 55.6 67 C56.6 82 53.6 97 52.4 114"
          stroke="#CA8858"
          strokeWidth="1.05"
          strokeLinecap="round"
          opacity="0.34"
        />

        <rect
          x="0"
          y="0"
          width="100"
          height="132"
          fill="url(#mc-bean-vignette)"
        />
      </g>

      <path
        d="M49.5 10.5 C43.5 7 34 8.5 25 16.5 C13.5 27 8.5 46 8.5 67 C8.5 89 14.5 107 26.5 117.5 C35 124.5 43.5 125 49.5 121.8 C55 125 64 124.5 73 117 C85.5 106 91.5 88 91.5 65 C91.5 44 85 26 73 16 C63.5 8 55 7 49.5 10.5 Z"
        stroke="#2C1207"
        strokeWidth="1.25"
        opacity="0.72"
      />
    </svg>
  );
}

function CoffeeCursor() {
  const [enabled, setEnabled] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isSuspended, setIsSuspended] = useState(false);
  const [isInteractive, setIsInteractive] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [isLightSurface, setIsLightSurface] = useState(false);
  const [ripples, setRipples] = useState<CoffeeRipple[]>([]);

  const rawX = useMotionValue(-180);
  const rawY = useMotionValue(-180);
  const ringX = useSpring(rawX, { stiffness: 360, damping: 28, mass: 0.45 });
  const ringY = useSpring(rawY, { stiffness: 360, damping: 28, mass: 0.45 });
  const glowX = useSpring(rawX, { stiffness: 170, damping: 28, mass: 0.45 });
  const glowY = useSpring(rawY, { stiffness: 170, damping: 28, mass: 0.45 });

  const lastTargetRef = useRef<Element | null>(null);
  const isVisibleRef = useRef(false);
  const rippleIdRef = useRef(0);
  const rippleTimersRef = useRef<number[]>([]);

  useEffect(() => {
    const pointerQuery = window.matchMedia(
      "(pointer: fine) and (hover: hover)",
    );
    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const syncEnabled = () => {
      setEnabled(pointerQuery.matches && !reducedQuery.matches);
    };

    syncEnabled();
    pointerQuery.addEventListener("change", syncEnabled);
    reducedQuery.addEventListener("change", syncEnabled);

    return () => {
      pointerQuery.removeEventListener("change", syncEnabled);
      reducedQuery.removeEventListener("change", syncEnabled);
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (enabled) {
      root.classList.add("mancafe-custom-cursor-active");
    } else {
      root.classList.remove("mancafe-custom-cursor-active");
    }
    return () => {
      root.classList.remove("mancafe-custom-cursor-active");
    };
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;

    const show = () => {
      if (!isVisibleRef.current) {
        isVisibleRef.current = true;
        setIsVisible(true);
      }
    };

    const hide = () => {
      if (isVisibleRef.current) {
        isVisibleRef.current = false;
        setIsVisible(false);
      }
      setIsPressed(false);
    };

    const evaluateTarget = (target: EventTarget | null) => {
      if (!(target instanceof Element)) return;
      if (target === lastTargetRef.current) return;
      lastTargetRef.current = target;

      const suspended = Boolean(
        target.closest(
          'input, textarea, select, [contenteditable="true"], iframe, [data-cursor-suspend="true"]',
        ),
      );
      setIsSuspended(suspended);

      if (!suspended) {
        const interactive = Boolean(
          target.closest(
            'a, button, [role="button"], [data-cursor-interactive="true"]',
          ),
        );
        setIsInteractive(interactive);
        setIsLightSurface(detectLightSurface(target));
      } else {
        setIsInteractive(false);
        setIsLightSurface(detectLightSurface(target));
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") {
        hide();
        return;
      }
      if (!isVisibleRef.current) {
        rawX.jump(e.clientX);
        rawY.jump(e.clientY);
        ringX.jump(e.clientX);
        ringY.jump(e.clientY);
        glowX.jump(e.clientX);
        glowY.jump(e.clientY);
        show();
      } else {
        rawX.set(e.clientX);
        rawY.set(e.clientY);
      }
      evaluateTarget(e.target);
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType === "touch" || e.button !== 0) return;

      rawX.set(e.clientX);
      rawY.set(e.clientY);
      evaluateTarget(e.target);

      const targetEl = e.target instanceof Element ? e.target : null;
      const suspended = Boolean(
        targetEl?.closest(
          'input, textarea, select, [contenteditable="true"], iframe, [data-cursor-suspend="true"]',
        ),
      );
      if (suspended) return;

      setIsPressed(true);
      const rippleLight = detectLightSurface(targetEl);
      const id = ++rippleIdRef.current;

      setRipples((prev) => [
        ...prev.slice(-4),
        { id, x: e.clientX, y: e.clientY, isLight: rippleLight },
      ]);

      const timer = window.setTimeout(() => {
        setRipples((prev) => prev.filter((item) => item.id !== id));
        rippleTimersRef.current = rippleTimersRef.current.filter(
          (t) => t !== timer,
        );
      }, 720);
      rippleTimersRef.current.push(timer);
    };

    const handlePointerUp = () => {
      setIsPressed(false);
    };

    const handleClick = () => {
      window.requestAnimationFrame(() => {
        lastTargetRef.current = null;
        const underCursor = document.elementFromPoint(rawX.get(), rawY.get());
        if (underCursor) {
          evaluateTarget(underCursor);
        }
      });
    };

    document.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    document.addEventListener("pointerdown", handlePointerDown, {
      passive: true,
    });
    document.addEventListener("pointerup", handlePointerUp, { passive: true });
    document.addEventListener("click", handleClick, { passive: true });
    document.addEventListener("mouseleave", hide);
    window.addEventListener("blur", hide);

    return () => {
      document.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("pointerup", handlePointerUp);
      document.removeEventListener("click", handleClick);
      document.removeEventListener("mouseleave", hide);
      window.removeEventListener("blur", hide);
      rippleTimersRef.current.forEach((timer) => window.clearTimeout(timer));
      rippleTimersRef.current = [];
    };
  }, [enabled, rawX, rawY, ringX, ringY, glowX, glowY]);

  if (!enabled) return null;

  const showCursor = isVisible && !isSuspended;
  const ringBorderClass = isLightSurface
    ? isInteractive
      ? "border-[#9E5A36]/85"
      : "border-[#1C1613]/45"
    : isInteractive
      ? "border-[#DFA978]/90"
      : "border-[#FAF7F2]/50";
  const tickColorClass = isLightSurface ? "bg-[#1C1613]/55" : "bg-[#FAF7F2]/60";

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[40] overflow-hidden"
      >
        <motion.div
          className="fixed top-0 left-0 pointer-events-none will-change-transform"
          style={{ x: glowX, y: glowY }}
        >
          <div
            className="absolute top-0 left-0 pointer-events-none"
            style={{ transform: "translate(-50%, -50%)" }}
          >
            <div
              className={`w-[260px] h-[260px] rounded-full transition-opacity duration-300 ease-out ${
                showCursor && !isLightSurface ? "opacity-100" : "opacity-0"
              }`}
              style={{
                background:
                  "radial-gradient(circle, rgba(223, 169, 120, 0.14) 0%, rgba(158, 90, 54, 0.055) 42%, transparent 72%)",
              }}
            />
            <div
              className={`absolute inset-0 w-[260px] h-[260px] rounded-full transition-opacity duration-300 ease-out ${
                showCursor && isLightSurface ? "opacity-100" : "opacity-0"
              }`}
              style={{
                background:
                  "radial-gradient(circle, rgba(158, 90, 54, 0.09) 0%, rgba(200, 166, 130, 0.035) 44%, transparent 72%)",
              }}
            />
          </div>
        </motion.div>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[9990] overflow-hidden"
      >
        <AnimatePresence>
          {ripples.map((ripple) => {
            const rippleBorder = ripple.isLight
              ? "border-[#9E5A36]"
              : "border-[#DFA978]";

            return (
              <div
                key={ripple.id}
                className="fixed top-0 left-0 pointer-events-none"
                style={{
                  transform: `translate3d(${ripple.x}px, ${ripple.y}px, 0)`,
                }}
              >
                <div
                  className="absolute top-0 left-0 pointer-events-none"
                  style={{ transform: "translate(-50%, -50%)" }}
                >
                  <motion.span
                    initial={{ scale: 0.14, opacity: 0.7 }}
                    animate={{ scale: 1, opacity: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.65, ease: EASE_EDITORIAL }}
                    style={{ transformOrigin: "50% 50%" }}
                    className={`block w-[76px] h-[76px] rounded-full border ${rippleBorder}`}
                  />
                </div>
                <div
                  className="absolute top-0 left-0 pointer-events-none"
                  style={{ transform: "translate(-50%, -50%)" }}
                >
                  <motion.span
                    initial={{ scale: 0.12, opacity: 0.45 }}
                    animate={{ scale: 1, opacity: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{
                      duration: 0.52,
                      delay: 0.08,
                      ease: EASE_EDITORIAL,
                    }}
                    style={{ transformOrigin: "50% 50%" }}
                    className={`block w-[46px] h-[46px] rounded-full border ${rippleBorder}`}
                  />
                </div>
              </div>
            );
          })}
        </AnimatePresence>

        <motion.div
          className="fixed top-0 left-0 pointer-events-none will-change-transform"
          style={{ x: ringX, y: ringY }}
        >
          <div
            className="absolute top-0 left-0 pointer-events-none"
            style={{ transform: "translate(-50%, -50%)" }}
          >
            <motion.div
              animate={{
                width: isPressed ? 38 : isInteractive ? 60 : 46,
                height: isPressed ? 38 : isInteractive ? 60 : 46,
                opacity: showCursor ? 1 : 0,
                scale: showCursor ? 1 : 0.78,
              }}
              transition={{ duration: 0.22, ease: EASE_EDITORIAL }}
              style={{ transformOrigin: "50% 50%" }}
              className={`relative block rounded-full border transition-colors duration-200 ${ringBorderClass}`}
            >
              <span
                className={`absolute w-[1px] h-[5px] transition-colors duration-200 ${tickColorClass}`}
                style={{
                  top: "-6px",
                  left: "50%",
                  transform: "translateX(-50%)",
                }}
              />
              <span
                className={`absolute w-[1px] h-[5px] transition-colors duration-200 ${tickColorClass}`}
                style={{
                  bottom: "-6px",
                  left: "50%",
                  transform: "translateX(-50%)",
                }}
              />
              <span
                className={`absolute h-[1px] w-[5px] transition-colors duration-200 ${tickColorClass}`}
                style={{
                  left: "-6px",
                  top: "50%",
                  transform: "translateY(-50%)",
                }}
              />
              <span
                className={`absolute h-[1px] w-[5px] transition-colors duration-200 ${tickColorClass}`}
                style={{
                  right: "-6px",
                  top: "50%",
                  transform: "translateY(-50%)",
                }}
              />
            </motion.div>
          </div>
        </motion.div>

        <motion.div
          className="fixed top-0 left-0 pointer-events-none will-change-transform"
          style={{ x: rawX, y: rawY }}
        >
          <div
            className="absolute top-0 left-0 pointer-events-none"
            style={{ transform: "translate(-50%, -50%)" }}
          >
            <motion.div
              animate={{
                opacity: showCursor ? 1 : 0,
                scale: !showCursor
                  ? 0.5
                  : isPressed
                    ? 0.85
                    : isInteractive
                      ? 1.14
                      : 1,
                rotate: isInteractive ? 16 : -14,
              }}
              transition={{
                opacity: { duration: 0.16 },
                scale: { duration: 0.2, ease: EASE_EDITORIAL },
                rotate: { duration: 0.55, ease: EASE_EDITORIAL },
              }}
              style={{ transformOrigin: "50% 50%" }}
              className="w-[22px] h-[29px] flex items-center justify-center"
            >
              <CoffeeBeanIcon
                className={`w-full h-full ${
                  isLightSurface
                    ? "drop-shadow-[0_2px_3px_rgba(28,22,19,0.28)]"
                    : "drop-shadow-[0_1px_4px_rgba(0,0,0,0.55)]"
                }`}
              />
            </motion.div>
          </div>
        </motion.div>
      </div>
    </>
  );
}

// ============================================================================
// 3. GSAP WORD-BY-WORD REVEAL COMPONENT (SAFE ON LANGUAGE TOGGLE)
// ============================================================================

function SplitWords({
  text,
  className = "",
  as: Tag = "span",
  triggerOnScroll = true,
}: {
  text: string;
  className?: string;
  as?: "h1" | "h2" | "h3" | "span";
  triggerOnScroll?: boolean;
}) {
  const containerRef = useRef<HTMLHeadingElement>(null);
  const hasRevealedRef = useRef(false);
  const words = useMemo(() => text.split(" "), [text]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || hasRevealedRef.current) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced) {
      hasRevealedRef.current = true;
      return;
    }

    let ctx: gsap.Context | undefined;
    try {
      ctx = gsap.context(() => {
        const wordEls = el.querySelectorAll(".gsap-word-inner");
        if (wordEls.length === 0) return;

        gsap.fromTo(
          wordEls,
          {
            yPercent: 115,
            opacity: 0,
            rotateX: -18,
          },
          {
            yPercent: 0,
            opacity: 1,
            rotateX: 0,
            duration: 0.78,
            stagger: 0.05,
            ease: "power3.out",
            onStart: () => {
              hasRevealedRef.current = true;
            },
            ...(triggerOnScroll
              ? {
                  scrollTrigger: {
                    trigger: el,
                    start: "top 90%",
                    once: true,
                  },
                }
              : {
                  delay: 0.1,
                }),
          },
        );
      }, el);
    } catch {
      hasRevealedRef.current = true;
    }

    return () => {
      ctx?.revert();
    };
  }, [text, triggerOnScroll]);

  return (
    <Tag ref={containerRef} className={className}>
      {words.map((word, idx) => (
        <span
          key={`${idx}-${word}`}
          className="inline-block overflow-hidden align-bottom pb-[0.08em] mr-[0.26em] last:mr-0"
        >
          <span className="gsap-word-inner inline-block will-change-transform">
            {word}
          </span>
        </span>
      ))}
    </Tag>
  );
}

// ============================================================================
// 4. CUSTOM SVG ICONS & SAFE IMAGE COMPONENT
// ============================================================================

function InstagramIcon({
  className = "w-[0.95rem] h-[0.95rem]",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function FacebookIcon({
  className = "w-[0.95rem] h-[0.95rem]",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

function ManCafeLogo({
  className = "w-[2.25rem] h-[2.25rem]",
  clipId = "mancafe-logo-clip",
}: {
  className?: string;
  clipId?: string;
}) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <clipPath id={clipId}>
          <circle cx="50" cy="50" r="44" />
        </clipPath>
      </defs>

      <g clipPath={`url(#${clipId})`}>
        <polygon
          points="8,84 37,21.5 58.5,67.8 47.8,67.8 37,44.5 16.8,88"
          fill="#F6F1E9"
        />
        <polygon
          points="48.25,45.7 59.5,21.5 88.5,84 79.7,88 59.5,44.5 53.6,57.2"
          fill="#F6F1E9"
        />
      </g>

      <circle cx="50" cy="50" r="44" stroke="#F6F1E9" strokeWidth="2.2" />
    </svg>
  );
}

function SafeImage({
  src,
  fallbackSrc,
  alt,
  className = "",
}: {
  src: string;
  fallbackSrc?: string;
  alt: string;
  className?: string;
}) {
  const [currentSrc, setCurrentSrc] = useState(src);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setCurrentSrc(src);
    setHasError(false);
  }, [src]);

  const handleImageError = () => {
    if (fallbackSrc && currentSrc !== fallbackSrc) {
      setCurrentSrc(fallbackSrc);
      return;
    }
    setHasError(true);
  };

  if (hasError) {
    return (
      <div
        className={`w-full h-full flex flex-col items-center justify-center bg-[#1C1613] text-[#EAE1D3] p-[1.5rem] text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <span className="font-serif italic text-[1.25rem] text-[#C68B59]">
          ManCafe.
        </span>
        <span className="mt-[0.25rem] text-[0.6875rem] tracking-[0.2em] uppercase text-[#D6C8B4]/70">
          Medan Deli • North Sumatra
        </span>
      </div>
    );
  }

  return (
    <img
      src={currentSrc}
      alt={alt}
      loading="lazy"
      onError={handleImageError}
      className={className}
    />
  );
}

// ============================================================================
// 5. MAIN PAGE COMPONENT
// ============================================================================

export function App() {
  const [lang, setLang] = useState<Lang>("id");
  const [scrolled, setScrolled] = useState(false);
  const [selectedPillarId, setSelectedPillarId] = useState<string>(
    HIGHLIGHT_PILLARS[0].id,
  );
  const [lightingMood, setLightingMood] = useState<"morning" | "evening">(
    "morning",
  );
  const [baseMood, setBaseMood] = useState<"morning" | "evening">("morning");
  const [moodTransitionKey, setMoodTransitionKey] = useState(0);

  const [activeCategory, setActiveCategory] = useState<MenuCategory>("All");
  const [cart, setCart] = useState<Record<string, CartEntry>>({});
  const [collapsedCustomIds, setCollapsedCustomIds] = useState<
    Record<string, boolean>
  >({});
  const [hideFloatingBar, setHideFloatingBar] = useState(false);

  const [copied, setCopied] = useState(false);
  const [intent, setIntent] = useState<VisitIntent>("wfc");
  const [guestName, setGuestName] = useState("");
  const [guestIndex, setGuestIndex] = useState(1);

  const [arrivalDayMode, setArrivalDayMode] = useState<ArrivalDayMode>("today");
  const [customDate, setCustomDate] = useState<string>(() => getTodayIsoDate());
  const [arrivalClock, setArrivalClock] = useState<string>("16:00");

  const lenisRef = useRef<Lenis | null>(null);
  const heroBgRef = useRef<HTMLDivElement>(null);
  const visitSectionRef = useRef<HTMLElement>(null);
  const footerRef = useRef<HTMLElement>(null);

  const t = UI_COPY[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    const visitEl = visitSectionRef.current;
    const footerEl = footerRef.current;
    if (!visitEl && !footerEl) return;

    const visibleTargets = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            visibleTargets.add(entry.target);
          } else {
            visibleTargets.delete(entry.target);
          }
        });
        setHideFloatingBar(visibleTargets.size > 0);
      },
      { threshold: 0.1 },
    );

    if (visitEl) observer.observe(visitEl);
    if (footerEl) observer.observe(footerEl);

    return () => observer.disconnect();
  }, []);

  const handleMoodSwitch = (nextMood: "morning" | "evening") => {
    if (nextMood === lightingMood) return;
    setBaseMood(lightingMood);
    setLightingMood(nextMood);
    setMoodTransitionKey((prev) => prev + 1);
  };

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (x: number) => Math.min(1, 1.001 - Math.pow(2, -10 * x)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    let ctx: gsap.Context | undefined;
    try {
      ctx = gsap.context(() => {
        if (heroBgRef.current && window.innerWidth >= 768) {
          gsap.to(heroBgRef.current, {
            yPercent: 6,
            ease: "none",
            scrollTrigger: {
              trigger: "#home",
              start: "top top",
              end: "bottom top",
              scrub: true,
            },
          });
        }
      });
    } catch {
      // Safe fallback
    }

    return () => {
      cancelAnimationFrame(rafId);
      ctx?.revert();
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 32);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTarget = (targetId: string) => {
    const targetEl = document.querySelector(targetId);
    if (!targetEl) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(targetEl as HTMLElement, { offset: -88 });
    } else {
      targetEl.scrollIntoView({ behavior: "smooth" });
    }
  };

  const scrollToSection = (
    e: React.MouseEvent<HTMLAnchorElement>,
    targetId: string,
  ) => {
    const targetEl = document.querySelector(targetId);
    if (!targetEl) return;
    e.preventDefault();
    scrollToTarget(targetId);
  };

  const isEvening = lightingMood === "evening";

  const activePillar =
    HIGHLIGHT_PILLARS.find((p) => p.id === selectedPillarId) ??
    HIGHLIGHT_PILLARS[0];

  const filteredMenu = useMemo(() => {
    if (activeCategory === "All") return MENU_ITEMS;
    return MENU_ITEMS.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  const orderItems = useMemo(() => {
    return Object.entries(cart)
      .filter(([, entry]) => entry.quantity > 0)
      .map(([id, entry]) => ({
        item: MENU_ITEMS.find((m) => m.id === id)!,
        entry,
      }))
      .filter((row) => Boolean(row.item));
  }, [cart]);

  const totalSelectedCount = useMemo(
    () => orderItems.reduce((acc, cur) => acc + cur.entry.quantity, 0),
    [orderItems],
  );

  const totalEstimate = useMemo(
    () =>
      orderItems.reduce(
        (sum, row) => sum + row.item.price * row.entry.quantity,
        0,
      ),
    [orderItems],
  );

  const activeGuestLabel = t.visit.guests[guestIndex] ?? t.visit.guests[1];

  const formattedArrivalDisplay = useMemo(() => {
    let dayLabel: string = t.visit.days.today;
    if (arrivalDayMode === "tomorrow") {
      dayLabel = t.visit.days.tomorrow;
    } else if (arrivalDayMode === "custom" && customDate) {
      const parsed = new Date(`${customDate}T00:00:00`);
      if (!Number.isNaN(parsed.getTime())) {
        dayLabel = parsed.toLocaleDateString(t.visit.dateLocale, {
          day: "numeric",
          month: "short",
          year: "numeric",
        });
      }
    }
    const cleanClock = arrivalClock.trim() || "16:00";
    return `${dayLabel}, ${cleanClock} WIB`;
  }, [
    arrivalDayMode,
    customDate,
    arrivalClock,
    t.visit.days,
    t.visit.dateLocale,
  ]);

  const formattedWhatsappMessage = useMemo(() => {
    const trimmedName = guestName.trim();
    const guestLabel =
      trimmedName.length > 0 ? trimmedName : t.visit.guestFallback;
    const intentLabel = t.visit.waIntentLabels[intent];

    const lines = [
      t.visit.waHello,
      t.visit.waIntro(guestLabel, intentLabel),
      ``,
      `• ${t.visit.waGuests}: ${activeGuestLabel}`,
      `• ${t.visit.waArrival}: ${formattedArrivalDisplay}`,
    ];

    if (orderItems.length > 0) {
      lines.push(``, t.visit.waMenuHeader);
      orderItems.forEach(({ item, entry }) => {
        lines.push(`- ${item.name} (${entry.quantity}x)`);
        const specs = formatEntrySpecs(item, entry, lang);
        if (specs) {
          lines.push(`  ↳ ${specs}`);
        }
      });
      lines.push(
        `${t.visit.waTotal}: IDR ${totalEstimate.toLocaleString(
          lang === "id" ? "id-ID" : "en-US",
        )}`,
      );
    }

    lines.push(``, t.visit.waClosing);
    return lines.join("\n");
  }, [
    guestName,
    intent,
    activeGuestLabel,
    formattedArrivalDisplay,
    orderItems,
    totalEstimate,
    lang,
    t.visit,
  ]);

  const whatsappUrl = `https://wa.me/${MANCAFE_INFO.whatsappNumber}?text=${encodeURIComponent(
    formattedWhatsappMessage,
  )}`;

  const handleAddOrIncrement = (item: MenuItem) => {
    setCart((prev) => {
      const existing = prev[item.id];
      if (existing) {
        return {
          ...prev,
          [item.id]: { ...existing, quantity: existing.quantity + 1 },
        };
      }
      return {
        ...prev,
        [item.id]: createDefaultCartEntry(item),
      };
    });
    setCollapsedCustomIds((prev) => ({ ...prev, [item.id]: false }));
  };

  const handleDecrement = (itemId: string) => {
    setCart((prev) => {
      const existing = prev[itemId];
      if (!existing) return prev;
      if (existing.quantity <= 1) {
        const next = { ...prev };
        delete next[itemId];
        return next;
      }
      return {
        ...prev,
        [itemId]: { ...existing, quantity: existing.quantity - 1 },
      };
    });
  };

  const updateCartEntry = (
    itemId: string,
    patch: Partial<Omit<CartEntry, "quantity">>,
  ) => {
    setCart((prev) => {
      const existing = prev[itemId];
      if (!existing) return prev;
      return {
        ...prev,
        [itemId]: { ...existing, ...patch },
      };
    });
  };

  const toggleFoodTag = (itemId: string, tag: FoodTag) => {
    setCart((prev) => {
      const existing = prev[itemId];
      if (!existing) return prev;
      const exists = existing.foodTags.includes(tag);
      const nextTags = exists
        ? existing.foodTags.filter((itemTag) => itemTag !== tag)
        : [...existing.foodTags, tag];
      return {
        ...prev,
        [itemId]: { ...existing, foodTags: nextTags },
      };
    });
  };

  const toggleCustomizerPanel = (itemId: string) => {
    setCollapsedCustomIds((prev) => ({
      ...prev,
      [itemId]: !prev[itemId],
    }));
  };

  const handleCopyAddress = async () => {
    const text = `${MANCAFE_INFO.brandName} — ${MANCAFE_INFO.address} (${MANCAFE_INFO.googleMapsUrl})`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Ignore if clipboard access is restricted by browser
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="mancafe-editorial w-full min-h-screen overflow-x-clip bg-[#120E0B] text-[#F6F1E9] antialiased selection:bg-[#9E5A36] selection:text-[#FAF7F2]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@300;400;500;600&display=swap');
        html {
          font-size: 100%;
          scroll-behavior: auto;
        }
        .mancafe-editorial {
          font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
        }
        .mancafe-editorial .font-serif {
          font-family: 'Cormorant Garamond', Georgia, serif;
        }
        .mancafe-editorial .font-mono {
          font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;
        }

        .mancafe-editorial h1,
        .mancafe-editorial h2,
        .mancafe-editorial h3,
        .mancafe-editorial h4,
        .mancafe-editorial h5,
        .mancafe-editorial h6 {
          text-wrap: balance;
        }

        .mancafe-editorial p {
          text-wrap: pretty;
        }

        .visit-grid-base {
          background-image:
            radial-gradient(circle at 0.5px 0.5px, rgba(223, 169, 120, 0.22) 1px, transparent 1.6px),
            linear-gradient(to right, rgba(223, 169, 120, 0.085) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(223, 169, 120, 0.085) 1px, transparent 1px);
          background-size: 44px 44px;
          mask-image: linear-gradient(to bottom, transparent 0%, black 12%, black 88%, transparent 100%);
          -webkit-mask-image: linear-gradient(to bottom, transparent 0%, black 12%, black 88%, transparent 100%);
        }

        @media (pointer: fine) and (hover: hover) {
          .mancafe-custom-cursor-active,
          .mancafe-custom-cursor-active * {
            cursor: none !important;
          }
          .mancafe-custom-cursor-active input,
          .mancafe-custom-cursor-active textarea,
          .mancafe-custom-cursor-active select,
          .mancafe-custom-cursor-active [contenteditable="true"],
          .mancafe-custom-cursor-active iframe,
          .mancafe-custom-cursor-active [data-cursor-suspend="true"],
          .mancafe-custom-cursor-active [data-cursor-suspend="true"] * {
            cursor: auto !important;
          }
          .mancafe-custom-cursor-active input[type="text"],
          .mancafe-custom-cursor-active input[type="email"],
          .mancafe-custom-cursor-active textarea {
            cursor: text !important;
          }
        }
      `}</style>

      <CoffeeCursor />

      {/* ==================== RESPONSIVE ARCHITECTURAL NAVBAR ==================== */}
      <header
        className={`sticky top-0 z-50 w-[100vw] transition-all duration-300 border-b ${
          scrolled
            ? "bg-[#120E0B]/95 backdrop-blur-md border-white/10"
            : "bg-[#120E0B]/85 backdrop-blur-sm border-white/5"
        }`}
      >
        <div className="w-[92%] sm:w-[90%] max-w-[72rem] mx-auto h-[4.5rem] sm:h-[5rem] flex items-center justify-between gap-[0.5rem] sm:gap-[1rem]">
          <a
            href="#home"
            onClick={(e) => scrollToSection(e, "#home")}
            className="inline-flex items-center gap-[0.5rem] sm:gap-[0.75rem] group shrink-0"
          >
            <ManCafeLogo
              clipId="navbar-logo-clip"
              className="w-[1.95rem] h-[1.95rem] sm:w-[2.5rem] sm:h-[2.5rem] shrink-0 transition-transform duration-300 group-hover:scale-105"
            />
            <span className="font-serif text-[1.4rem] sm:text-[2rem] font-semibold tracking-tight text-[#FAF7F2] group-hover:text-[#DFA978] transition-colors">
              {MANCAFE_INFO.brandName}
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-[2rem] lg:gap-[2.25rem] text-[0.75rem] font-medium uppercase tracking-[0.16em] text-[#EAE1D3]/80">
            <a
              href="#home"
              onClick={(e) => scrollToSection(e, "#home")}
              className="hover:text-[#DFA978] transition-colors"
            >
              {t.nav.home}
            </a>
            <a
              href="#highlights"
              onClick={(e) => scrollToSection(e, "#highlights")}
              className="hover:text-[#DFA978] transition-colors"
            >
              {t.nav.highlights}
            </a>
            <a
              href="#menu"
              onClick={(e) => scrollToSection(e, "#menu")}
              className="hover:text-[#DFA978] transition-colors"
            >
              {t.nav.menu}
            </a>
            <a
              href="#reviews"
              onClick={(e) => scrollToSection(e, "#reviews")}
              className="hover:text-[#DFA978] transition-colors"
            >
              {t.nav.reviews}
            </a>
            <a
              href="#visit"
              onClick={(e) => scrollToSection(e, "#visit")}
              className="hover:text-[#DFA978] transition-colors"
            >
              {t.nav.visit}
            </a>
          </nav>

          <div className="flex items-center gap-[0.45rem] sm:gap-[0.75rem] shrink-0">
            <div
              role="group"
              aria-label={t.nav.langAria}
              className="inline-flex items-center border border-white/15 bg-[#1C1613] rounded-[2px] p-[0.15rem] shrink-0"
            >
              {(["id", "en"] as const).map((code) => {
                const isActive = lang === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setLang(code)}
                    aria-pressed={isActive}
                    className={`px-[0.45rem] sm:px-[0.55rem] py-[0.3rem] text-[0.625rem] sm:text-[0.6875rem] font-mono font-medium uppercase tracking-wider rounded-[1px] transition-colors ${
                      isActive
                        ? "bg-[#FAF7F2] text-[#120E0B]"
                        : "text-[#D6C8B4]/65 hover:text-[#FAF7F2]"
                    }`}
                  >
                    {code.toUpperCase()}
                  </button>
                );
              })}
            </div>

            <motion.a
              href="#visit"
              onClick={(e) => scrollToSection(e, "#visit")}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              className="inline-flex items-center justify-center gap-[0.4rem] bg-[#9E5A36] hover:bg-[#B56A42] text-[#FAF7F2] px-[0.7rem] sm:px-[1.25rem] py-[0.58rem] sm:py-[0.75rem] min-h-[2.4rem] sm:min-h-[2.625rem] text-[0.625rem] sm:text-[0.75rem] font-medium uppercase tracking-[0.12em] sm:tracking-[0.15em] rounded-[2px] transition-colors shrink-0"
            >
              <span>
                {totalSelectedCount > 0
                  ? `${t.nav.orderPrefix} (${totalSelectedCount})`
                  : t.nav.reserve}
              </span>
            </motion.a>
          </div>
        </div>

        <nav
          aria-label="Mobile navigation"
          className="md:hidden w-full border-t border-white/10 bg-[#120E0B]/95"
        >
          <div className="w-[92%] mx-auto py-[0.5rem] flex items-center justify-between gap-[0.35rem] text-[0.625rem] sm:text-[0.6875rem] font-mono uppercase tracking-[0.08em] text-[#EAE1D3]/80">
            <a
              href="#home"
              onClick={(e) => scrollToSection(e, "#home")}
              className="py-[0.2rem] hover:text-[#DFA978] transition-colors"
            >
              {t.nav.home}
            </a>
            <a
              href="#highlights"
              onClick={(e) => scrollToSection(e, "#highlights")}
              className="py-[0.2rem] hover:text-[#DFA978] transition-colors"
            >
              {t.nav.highlights}
            </a>
            <a
              href="#menu"
              onClick={(e) => scrollToSection(e, "#menu")}
              className="py-[0.2rem] hover:text-[#DFA978] transition-colors"
            >
              {t.nav.menu}
            </a>
            <a
              href="#reviews"
              onClick={(e) => scrollToSection(e, "#reviews")}
              className="py-[0.2rem] hover:text-[#DFA978] transition-colors"
            >
              {t.nav.reviews}
            </a>
            <a
              href="#visit"
              onClick={(e) => scrollToSection(e, "#visit")}
              className="py-[0.2rem] text-[#DFA978] font-medium"
            >
              {t.nav.visit}
            </a>
          </div>
        </nav>
      </header>

      <main className="w-full">
        {/* ==================== 1. FULL-SCREEN HERO ==================== */}
        <section
          id="home"
          className="relative w-[100vw] min-h-[78svh] sm:min-h-[88vh] flex items-center overflow-hidden bg-[#120E0B]"
        >
          <div
            ref={heroBgRef}
            className="absolute inset-0 md:-top-[1.5rem] md:-bottom-[1.5rem] w-full"
          >
            <SafeImage
              src={HERO_IMAGE}
              fallbackSrc={HERO_FALLBACK_IMAGE}
              alt="Warm coffee bar and freshly brewed coffee at ManCafe Medan"
              className="w-full h-full object-cover object-[68%_center] sm:object-center scale-100 md:scale-[1.03]"
            />
          </div>

          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#120E0B] via-[#120E0B]/88 to-[#120E0B]/40"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#120E0B] via-transparent to-[#120E0B]/45"
          />

          <div className="relative z-10 w-[92%] sm:w-[90%] max-w-[72rem] mx-auto py-[4rem] sm:py-[6rem]">
            <div className="w-full max-w-[36rem]">
              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, ease: EASE_EDITORIAL }}
                className="text-[0.75rem] font-mono uppercase tracking-[0.26em] text-[#DFA978]"
              >
                {t.hero.eyebrow}
              </motion.p>

              <SplitWords
                as="h1"
                text={t.hero.title}
                triggerOnScroll={false}
                className="mt-[1rem] font-serif text-[clamp(2.5rem,8vw,4.5rem)] font-semibold leading-[1.05] tracking-tight text-[#FAF7F2]"
              />

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.3, ease: EASE_EDITORIAL }}
                className="mt-[1.35rem] text-[1rem] sm:text-[1.125rem] text-[#EAE1D3]/85 leading-relaxed font-light w-full max-w-[32rem]"
              >
                {t.hero.subtitle}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.4, ease: EASE_EDITORIAL }}
                className="mt-[2.25rem] flex flex-col sm:flex-row items-stretch sm:items-center gap-[0.875rem] sm:gap-[1rem] w-full sm:w-auto"
              >
                <motion.a
                  href="#visit"
                  onClick={(e) => scrollToSection(e, "#visit")}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full sm:w-auto inline-flex items-center justify-center bg-[#B35622] hover:bg-[#C6632C] text-[#FAF7F2] px-[2.25rem] sm:px-[2.6rem] py-[1.15rem] sm:py-[1.3rem] min-h-[3.5rem] sm:min-h-[3.85rem] text-[0.875rem] sm:text-[0.9375rem] font-semibold uppercase tracking-[0.16em] rounded-[2px] ring-1 ring-[#F0C298]/55 shadow-[0_12px_32px_rgba(179,86,34,0.45)] hover:shadow-[0_16px_42px_rgba(198,99,44,0.58)] transition-all duration-200"
                >
                  {t.hero.ctaPrimary}
                </motion.a>

                <motion.a
                  href="#highlights"
                  onClick={(e) => scrollToSection(e, "#highlights")}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full sm:w-auto inline-flex items-center justify-center bg-[#FAF7F2] hover:bg-[#EAE1D3] text-[#120E0B] px-[1.75rem] py-[1rem] min-h-[3rem] text-[0.75rem] font-medium uppercase tracking-[0.18em] rounded-[2px] transition-colors"
                >
                  {t.hero.ctaSecondary}
                </motion.a>
              </motion.div>
            </div>
          </div>
        </section>

        {/* ==================== 2. DAY / NIGHT HIGHLIGHTS ==================== */}
        <section
          id="highlights"
          data-cursor-theme={isEvening ? "dark" : "light"}
          className={`relative overflow-hidden w-[100vw] py-[4.5rem] sm:py-[6rem] lg:py-[8rem] ${
            baseMood === "evening" ? "bg-[#17120E]" : "bg-[#FAF7F2]"
          } ${isEvening ? "text-[#F6F1E9]" : "text-[#1C1613]"}`}
        >
          <motion.div
            key={moodTransitionKey}
            aria-hidden="true"
            initial={
              moodTransitionKey === 0
                ? { clipPath: "circle(75% at 50% 50%)" }
                : { clipPath: "circle(0px at 50% 50%)" }
            }
            animate={{ clipPath: "circle(75% at 50% 50%)" }}
            transition={{
              duration: 1.35,
              ease: [0.35, 0, 0.2, 1],
            }}
            onAnimationComplete={() => setBaseMood(lightingMood)}
            className={`pointer-events-none absolute inset-0 z-0 will-change-[clip-path] ${
              isEvening ? "bg-[#17120E]" : "bg-[#FAF7F2]"
            }`}
          />

          <div className="relative z-10 w-[92%] sm:w-[90%] max-w-[72rem] mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-[1.75rem] pb-[3rem] sm:pb-[3.5rem]">
              <div className="w-full max-w-[32rem]">
                <SplitWords
                  as="h2"
                  text={t.highlights.title}
                  className={`mt-0 font-serif text-[clamp(2rem,5vw,2.75rem)] font-semibold leading-[1.12] transition-colors duration-700 ease-out ${
                    isEvening ? "text-[#FAF7F2]" : "text-[#1C1613]"
                  }`}
                />

                <div
                  className={`mt-[1.5rem] w-[4rem] h-[2px] transition-colors duration-700 ease-out ${
                    isEvening ? "bg-[#DFA978]" : "bg-[#1C1613]"
                  }`}
                />
              </div>

              <div className="flex flex-col sm:items-end gap-[0.625rem] w-full sm:w-auto">
                <span
                  className={`text-[0.75rem] font-mono tracking-wide transition-colors duration-700 ease-out ${
                    isEvening ? "text-[#D6C8B4]/70" : "text-[#1C1613]/65"
                  }`}
                >
                  {isEvening ? t.highlights.nightMeta : t.highlights.dayMeta}
                </span>

                <div
                  className={`grid grid-cols-2 sm:inline-flex w-full sm:w-auto p-[0.25rem] rounded-[2px] border transition-colors duration-700 ease-out ${
                    isEvening
                      ? "border-white/15 bg-[#221B16]"
                      : "border-[#1C1613]/20 bg-[#F2ECE1]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleMoodSwitch("morning")}
                    className={`inline-flex items-center justify-center gap-[0.5rem] px-[0.875rem] sm:px-[1rem] py-[0.55rem] min-h-[2.5rem] text-[0.75rem] font-medium uppercase tracking-wider transition-all duration-500 rounded-[2px] ${
                      !isEvening
                        ? "bg-[#FAF7F2] text-[#1C1613] shadow-sm"
                        : "text-[#D6C8B4]/65 hover:text-[#FAF7F2]"
                    }`}
                  >
                    <Sun className="w-[0.875rem] h-[0.875rem] text-[#9E5A36] shrink-0" />
                    <span>{t.highlights.dayBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMoodSwitch("evening")}
                    className={`inline-flex items-center justify-center gap-[0.5rem] px-[0.875rem] sm:px-[1rem] py-[0.55rem] min-h-[2.5rem] text-[0.75rem] font-medium uppercase tracking-wider transition-all duration-500 rounded-[2px] ${
                      isEvening
                        ? "bg-[#9E5A36] text-[#FAF7F2] shadow-sm"
                        : "text-[#1C1613]/65 hover:text-[#1C1613]"
                    }`}
                  >
                    <Moon className="w-[0.875rem] h-[0.875rem] text-[#DFA978] shrink-0" />
                    <span>{t.highlights.nightBtn}</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-[2.25rem]">
              {HIGHLIGHT_PILLARS.map((pillar, index) => {
                const isSelected = pillar.id === selectedPillarId;
                const activePhoto = isEvening
                  ? pillar.eveningImageUrl
                  : pillar.morningImageUrl;

                return (
                  <motion.article
                    key={pillar.id}
                    data-cursor-interactive="true"
                    initial={{ opacity: 0, y: 28 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                      duration: 0.65,
                      delay: index * 0.1,
                      ease: EASE_EDITORIAL,
                    }}
                    whileHover={{ y: -6 }}
                    onClick={() => setSelectedPillarId(pillar.id)}
                    className={`w-full group cursor-pointer flex flex-col justify-between transition-opacity ${
                      isSelected
                        ? "opacity-100"
                        : "opacity-90 hover:opacity-100"
                    }`}
                  >
                    <div className="w-full">
                      <div
                        className={`relative w-full aspect-[4/3] overflow-hidden bg-[#120E0B] border transition-colors duration-700 ease-out ${
                          isEvening ? "border-white/12" : "border-[#1C1613]/12"
                        }`}
                      >
                        <AnimatePresence mode="wait">
                          <motion.div
                            key={`${pillar.id}-${lightingMood}`}
                            initial={{ opacity: 0.35, scale: 1.03 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0.35 }}
                            transition={{
                              duration: 0.55,
                              ease: EASE_EDITORIAL,
                            }}
                            className="w-full h-full"
                          >
                            <SafeImage
                              src={activePhoto}
                              alt={`${pillar.title[lang]} (${
                                isEvening
                                  ? t.highlights.nightBadge
                                  : t.highlights.dayBadge
                              })`}
                              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                            />
                          </motion.div>
                        </AnimatePresence>

                        <span className="absolute top-[0.75rem] left-[0.75rem] bg-[#120E0B]/85 text-[#FAF7F2] font-mono text-[0.6875rem] px-[0.625rem] py-[0.25rem]">
                          {pillar.number}
                        </span>

                        <span
                          className={`absolute bottom-[0.75rem] right-[0.75rem] font-mono text-[0.6875rem] uppercase tracking-wider px-[0.625rem] py-[0.25rem] transition-colors duration-700 ease-out ${
                            isEvening
                              ? "bg-[#120E0B]/85 text-[#DFA978] border border-[#DFA978]/30"
                              : "bg-[#FAF7F2]/90 text-[#1C1613]"
                          }`}
                        >
                          {isEvening
                            ? t.highlights.nightBadge
                            : t.highlights.dayBadge}
                        </span>
                      </div>

                      <h3
                        className={`mt-[1.25rem] font-serif text-[clamp(1.4rem,2.4vw,1.65rem)] font-semibold transition-colors duration-500 ${
                          isEvening
                            ? "text-[#FAF7F2] group-hover:text-[#DFA978]"
                            : "text-[#1C1613] group-hover:text-[#9E5A36]"
                        }`}
                      >
                        {pillar.title[lang]}
                      </h3>

                      <p
                        className={`mt-[0.625rem] text-[0.9375rem] leading-relaxed transition-colors duration-700 ease-out ${
                          isEvening ? "text-[#EAE1D3]/75" : "text-[#1C1613]/75"
                        }`}
                      >
                        {isEvening
                          ? pillar.eveningAtmosphere[lang]
                          : pillar.morningAtmosphere[lang]}
                      </p>
                    </div>

                    <div
                      className={`mt-[1.5rem] pt-[1rem] border-t flex items-center justify-between gap-[0.75rem] transition-colors duration-700 ease-out ${
                        isEvening ? "border-white/12" : "border-[#1C1613]/12"
                      }`}
                    >
                      <span
                        className={`inline-flex items-center gap-[0.375rem] text-[0.75rem] font-mono transition-colors duration-700 ease-out ${
                          isEvening ? "text-[#D6C8B4]/75" : "text-[#1C1613]/70"
                        }`}
                      >
                        <Sparkles
                          className={`w-[0.875rem] h-[0.875rem] shrink-0 ${
                            isEvening ? "text-[#DFA978]" : "text-[#9E5A36]"
                          }`}
                        />
                        <span>{pillar.metaBadge[lang]}</span>
                      </span>

                      <span
                        className={`inline-flex items-center justify-center px-[0.875rem] py-[0.5rem] text-[0.6875rem] font-medium uppercase tracking-[0.14em] rounded-[2px] transition-colors duration-500 shrink-0 ${
                          isSelected
                            ? isEvening
                              ? "bg-[#DFA978] text-[#120E0B]"
                              : "bg-[#1C1613] text-[#FAF7F2]"
                            : isEvening
                              ? "bg-white/10 text-[#FAF7F2] group-hover:bg-white/20"
                              : "bg-[#C8A682]/35 text-[#1C1613] group-hover:bg-[#C8A682]/60"
                        }`}
                      >
                        <span>
                          {isSelected
                            ? t.highlights.selected
                            : t.highlights.viewDetails}
                        </span>
                      </span>
                    </div>
                  </motion.article>
                );
              })}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={`${activePillar.id}-${lightingMood}-${lang}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35, ease: EASE_EDITORIAL }}
                className={`w-full mt-[2.75rem] sm:mt-[3rem] p-[1.5rem] sm:p-[2.25rem] border flex flex-col lg:flex-row lg:items-center justify-between gap-[1.5rem] transition-colors duration-700 ease-out ${
                  isEvening
                    ? "bg-[#211A15]/95 border-[#DFA978]/25"
                    : "bg-[#F2ECE1]/95 border-[#1C1613]/12"
                }`}
              >
                <div className="w-full max-w-[42rem]">
                  <h4
                    className={`mt-0 font-serif text-[clamp(1.35rem,2.6vw,1.75rem)] font-semibold ${
                      isEvening ? "text-[#FAF7F2]" : "text-[#1C1613]"
                    }`}
                  >
                    {activePillar.title[lang]} — {activePillar.subtitle[lang]}
                  </h4>
                  <p
                    className={`mt-[0.625rem] text-[0.9375rem] leading-relaxed ${
                      isEvening ? "text-[#EAE1D3]/80" : "text-[#1C1613]/80"
                    }`}
                  >
                    {activePillar.description[lang]}
                  </p>
                </div>

                <div className="flex flex-wrap gap-[0.625rem] shrink-0">
                  {activePillar.amenities[lang].map((amenity) => (
                    <span
                      key={amenity}
                      className={`inline-flex items-center gap-[0.375rem] border px-[0.875rem] py-[0.5rem] text-[0.75rem] font-medium transition-colors duration-700 ease-out ${
                        isEvening
                          ? "bg-[#17120E] border-white/15 text-[#FAF7F2]"
                          : "bg-[#FAF7F2] border-[#1C1613]/15 text-[#1C1613]"
                      }`}
                    >
                      <Check
                        className={`w-[0.875rem] h-[0.875rem] shrink-0 ${
                          isEvening ? "text-[#DFA978]" : "text-[#9E5A36]"
                        }`}
                      />
                      {amenity}
                    </span>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </section>

        {/* ==================== 3. MENU EXPLORER WITH -/+ STEPPER & CUSTOMIZATION ==================== */}
        <section
          id="menu"
          className="w-[100vw] py-[4.5rem] sm:py-[6rem] lg:py-[8rem] bg-[#14100D] text-[#F6F1E9] border-t border-white/10"
        >
          <div className="w-[92%] sm:w-[90%] max-w-[72rem] mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-[1.5rem] pb-[2.5rem] border-b border-white/12">
              <div>
                <SplitWords
                  as="h2"
                  text={t.menu.title}
                  className="mt-0 font-serif text-[clamp(2rem,5vw,2.75rem)] font-semibold leading-tight text-[#FAF7F2]"
                />
              </div>

              <div className="flex flex-wrap gap-[0.5rem]">
                {CATEGORIES.map((category) => {
                  const isActive = activeCategory === category;
                  return (
                    <motion.button
                      key={category}
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => setActiveCategory(category)}
                      className={`px-[0.875rem] sm:px-[1rem] py-[0.55rem] min-h-[2.5rem] text-[0.75rem] font-medium uppercase tracking-[0.14em] rounded-[2px] border transition-colors ${
                        isActive
                          ? "bg-[#FAF7F2] text-[#120E0B] border-[#FAF7F2]"
                          : "bg-transparent text-[#D6C8B4]/80 border-white/15 hover:border-white/40"
                      }`}
                    >
                      {t.menu.categories[category]}
                    </motion.button>
                  );
                })}
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeCategory}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3, ease: EASE_EDITORIAL }}
                className="w-full mt-[2.75rem] sm:mt-[3rem] grid grid-cols-1 md:grid-cols-2 gap-x-[3.5rem] gap-y-[2.25rem]"
              >
                {filteredMenu.map((item, idx) => {
                  const entry = cart[item.id];
                  const qty = entry?.quantity ?? 0;
                  const isCustomizerOpen =
                    qty > 0 && !collapsedCustomIds[item.id];
                  const isServedIced =
                    item.temperature === "Iced" ||
                    (item.temperature === "Hot / Iced" &&
                      entry?.temp === "iced");

                  const foodOptions: FoodTag[] =
                    item.optionPreset === "food-pastry"
                      ? ["extra_warm", "separate_jam"]
                      : ["less_spicy", "separate_dip", "extra_crispy"];

                  return (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 18 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{
                        duration: 0.5,
                        delay: (idx % 4) * 0.06,
                        ease: EASE_EDITORIAL,
                      }}
                      className="w-full pb-[2rem] border-b border-white/10 flex flex-col justify-between gap-[1rem]"
                    >
                      <div className="w-full">
                        <div className="flex items-baseline justify-between gap-[1rem]">
                          <h3 className="font-serif text-[clamp(1.35rem,2.3vw,1.5rem)] font-semibold text-[#FAF7F2]">
                            {item.name}
                          </h3>
                          <span className="font-mono text-[0.875rem] tabular-nums text-[#FAF7F2] shrink-0">
                            {item.priceLabel}
                          </span>
                        </div>

                        <p className="mt-[0.25rem] text-[0.6875rem] font-mono uppercase tracking-wider text-[#D6C8B4]/55">
                          {t.menu.categories[item.category]} •{" "}
                          {getTempDisplay(item.temperature, lang)}
                        </p>

                        <p className="mt-[0.75rem] text-[0.9375rem] text-[#EAE1D3]/75 leading-relaxed">
                          {item.description[lang]}
                        </p>
                      </div>

                      <div className="w-full space-y-[0.875rem] pt-[0.25rem]">
                        <div className="flex flex-wrap items-center justify-between gap-[0.75rem]">
                          <span className="text-[0.75rem] text-[#D6C8B4]/60 italic">
                            {t.menu.notesPrefix}: {item.notes[lang].join(" · ")}
                          </span>

                          {qty === 0 ? (
                            <motion.button
                              type="button"
                              whileHover={{ scale: 1.03 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => handleAddOrIncrement(item)}
                              className="inline-flex items-center justify-center gap-[0.375rem] px-[0.875rem] py-[0.5rem] min-h-[2.375rem] text-[0.75rem] font-medium uppercase tracking-wider rounded-[2px] border border-white/20 text-[#FAF7F2] hover:bg-white/10 transition-colors shrink-0"
                            >
                              <Plus className="w-[0.875rem] h-[0.875rem]" />
                              <span>{t.menu.add}</span>
                            </motion.button>
                          ) : (
                            <div className="inline-flex items-center gap-[0.5rem] shrink-0">
                              <button
                                type="button"
                                onClick={() => toggleCustomizerPanel(item.id)}
                                className={`inline-flex items-center gap-[0.35rem] px-[0.6rem] py-[0.45rem] min-h-[2.375rem] text-[0.6875rem] font-mono uppercase tracking-wider rounded-[2px] border transition-colors ${
                                  isCustomizerOpen
                                    ? "border-[#DFA978]/60 text-[#DFA978] bg-[#DFA978]/10"
                                    : "border-white/20 text-[#EAE1D3]/80 hover:border-white/40"
                                }`}
                              >
                                <SlidersHorizontal className="w-[0.75rem] h-[0.75rem]" />
                                <span>
                                  {isCustomizerOpen
                                    ? t.menu.hideCustomize
                                    : t.menu.customize}
                                </span>
                              </button>

                              <div className="inline-flex items-center border border-[#9E5A36] bg-[#9E5A36] text-[#FAF7F2] rounded-[2px] overflow-hidden">
                                <button
                                  type="button"
                                  aria-label={`Remove one ${item.name}`}
                                  onClick={() => handleDecrement(item.id)}
                                  className="inline-flex items-center justify-center w-[2.2rem] h-[2.375rem] hover:bg-[#82492A] transition-colors"
                                >
                                  <Minus className="w-[0.85rem] h-[0.85rem]" />
                                </button>
                                <span className="min-w-[1.85rem] text-center font-mono text-[0.8125rem] font-medium tabular-nums select-none">
                                  {qty}
                                </span>
                                <button
                                  type="button"
                                  aria-label={`Add one ${item.name}`}
                                  onClick={() => handleAddOrIncrement(item)}
                                  className="inline-flex items-center justify-center w-[2.2rem] h-[2.375rem] hover:bg-[#82492A] transition-colors"
                                >
                                  <Plus className="w-[0.85rem] h-[0.85rem]" />
                                </button>
                              </div>
                            </div>
                          )}
                        </div>

                        <AnimatePresence initial={false}>
                          {isCustomizerOpen && entry && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{
                                duration: 0.24,
                                ease: EASE_EDITORIAL,
                              }}
                              className="overflow-hidden"
                            >
                              <div className="w-full bg-[#1C1613] border border-white/12 p-[0.875rem] space-y-[0.75rem] rounded-[2px]">
                                {item.optionPreset === "drink" ? (
                                  <>
                                    {item.temperature === "Hot / Iced" && (
                                      <div className="flex flex-wrap items-center gap-[0.4rem]">
                                        <span className="text-[0.625rem] font-mono uppercase tracking-wider text-[#D6C8B4]/60 min-w-[2.9rem]">
                                          {t.menu.tempLabel}:
                                        </span>
                                        {(
                                          [
                                            {
                                              id: "iced",
                                              label: t.menu.tempIced,
                                            },
                                            {
                                              id: "hot",
                                              label: t.menu.tempHot,
                                            },
                                          ] as const
                                        ).map((opt) => (
                                          <button
                                            key={opt.id}
                                            type="button"
                                            onClick={() =>
                                              updateCartEntry(item.id, {
                                                temp: opt.id,
                                              })
                                            }
                                            className={`px-[0.55rem] py-[0.28rem] text-[0.6875rem] font-mono rounded-[2px] border transition-colors ${
                                              entry.temp === opt.id
                                                ? "bg-[#DFA978] text-[#120E0B] border-[#DFA978] font-medium"
                                                : "border-white/15 text-[#EAE1D3]/80 hover:border-white/35"
                                            }`}
                                          >
                                            {opt.label}
                                          </button>
                                        ))}
                                      </div>
                                    )}

                                    <div className="flex flex-wrap items-center gap-[0.4rem]">
                                      <span className="text-[0.625rem] font-mono uppercase tracking-wider text-[#D6C8B4]/60 min-w-[2.9rem]">
                                        {t.menu.sugarLabel}:
                                      </span>
                                      {(
                                        [
                                          {
                                            id: "normal",
                                            label: t.menu.sugarNormal,
                                          },
                                          {
                                            id: "less",
                                            label: t.menu.sugarLess,
                                          },
                                          { id: "no", label: t.menu.sugarNo },
                                        ] as const
                                      ).map((opt) => (
                                        <button
                                          key={opt.id}
                                          type="button"
                                          onClick={() =>
                                            updateCartEntry(item.id, {
                                              sugar: opt.id,
                                            })
                                          }
                                          className={`px-[0.55rem] py-[0.28rem] text-[0.6875rem] font-mono rounded-[2px] border transition-colors ${
                                            entry.sugar === opt.id
                                              ? "bg-[#DFA978] text-[#120E0B] border-[#DFA978] font-medium"
                                              : "border-white/15 text-[#EAE1D3]/80 hover:border-white/35"
                                          }`}
                                        >
                                          {opt.label}
                                        </button>
                                      ))}
                                    </div>

                                    {isServedIced && (
                                      <div className="flex flex-wrap items-center gap-[0.4rem]">
                                        <span className="text-[0.625rem] font-mono uppercase tracking-wider text-[#D6C8B4]/60 min-w-[2.9rem]">
                                          {t.menu.iceLabel}:
                                        </span>
                                        {(
                                          [
                                            {
                                              id: "normal",
                                              label: t.menu.iceNormal,
                                            },
                                            {
                                              id: "less",
                                              label: t.menu.iceLess,
                                            },
                                          ] as const
                                        ).map((opt) => (
                                          <button
                                            key={opt.id}
                                            type="button"
                                            onClick={() =>
                                              updateCartEntry(item.id, {
                                                ice: opt.id,
                                              })
                                            }
                                            className={`px-[0.55rem] py-[0.28rem] text-[0.6875rem] font-mono rounded-[2px] border transition-colors ${
                                              entry.ice === opt.id
                                                ? "bg-[#DFA978] text-[#120E0B] border-[#DFA978] font-medium"
                                                : "border-white/15 text-[#EAE1D3]/80 hover:border-white/35"
                                            }`}
                                          >
                                            {opt.label}
                                          </button>
                                        ))}
                                      </div>
                                    )}
                                  </>
                                ) : (
                                  <div className="flex flex-wrap items-center gap-[0.4rem]">
                                    <span className="text-[0.625rem] font-mono uppercase tracking-wider text-[#D6C8B4]/60 mr-[0.2rem]">
                                      {t.menu.foodOptLabel}:
                                    </span>
                                    {foodOptions.map((tag) => {
                                      const active =
                                        entry.foodTags.includes(tag);
                                      return (
                                        <button
                                          key={tag}
                                          type="button"
                                          onClick={() =>
                                            toggleFoodTag(item.id, tag)
                                          }
                                          className={`px-[0.55rem] py-[0.28rem] text-[0.6875rem] font-mono rounded-[2px] border transition-colors ${
                                            active
                                              ? "bg-[#DFA978] text-[#120E0B] border-[#DFA978] font-medium"
                                              : "border-white/15 text-[#EAE1D3]/80 hover:border-white/35"
                                          }`}
                                        >
                                          {t.menu.foodTags[tag]}
                                        </button>
                                      );
                                    })}
                                  </div>
                                )}

                                <div>
                                  <label className="sr-only">
                                    {t.menu.noteLabel}
                                  </label>
                                  <input
                                    type="text"
                                    maxLength={80}
                                    value={entry.note}
                                    onChange={(e) =>
                                      updateCartEntry(item.id, {
                                        note: e.target.value,
                                      })
                                    }
                                    placeholder={t.menu.notePlaceholder}
                                    className="w-full bg-[#120E0B] border border-white/15 px-[0.65rem] py-[0.45rem] min-h-[2.3rem] text-[1rem] sm:text-[0.8125rem] text-[#FAF7F2] placeholder:text-[#D6C8B4]/40 rounded-[2px] focus:outline-none focus:border-[#DFA978]"
                                  />
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          </div>
        </section>

        {/* ==================== 4. GOOGLE REVIEWS SECTION (REAL REVIEWS) ==================== */}
        <section
          id="reviews"
          data-cursor-theme="dark"
          className="w-[100vw] py-[4.5rem] sm:py-[5.5rem] bg-[#191410] text-[#F6F1E9] border-t border-white/10"
        >
          <div className="w-[92%] sm:w-[90%] max-w-[72rem] mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-[1.5rem] pb-[2.5rem] border-b border-white/10">
              <div className="w-full max-w-[34rem]">
                <p className="text-[0.75rem] font-mono uppercase tracking-[0.22em] text-[#DFA978]">
                  {t.reviews.eyebrow}
                </p>
                <SplitWords
                  as="h2"
                  text={t.reviews.title}
                  className="mt-[0.5rem] font-serif text-[clamp(2rem,4.5vw,2.65rem)] font-semibold leading-tight text-[#FAF7F2]"
                />
                <p className="mt-[0.65rem] text-[0.9375rem] text-[#EAE1D3]/75 leading-relaxed">
                  {t.reviews.subtitle}
                </p>
              </div>

              <motion.a
                href={MANCAFE_INFO.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-[0.5rem] border border-[#DFA978]/45 hover:bg-[#DFA978] hover:text-[#120E0B] text-[#DFA978] px-[1.25rem] py-[0.8rem] min-h-[2.75rem] text-[0.75rem] font-medium uppercase tracking-[0.14em] rounded-[2px] transition-colors shrink-0"
              >
                <Star className="w-[0.875rem] h-[0.875rem] fill-current" />
                <span>{t.reviews.cta}</span>
                <ExternalLink className="w-[0.85rem] h-[0.85rem] opacity-75" />
              </motion.a>
            </div>

            <div className="mt-[2.5rem] grid grid-cols-1 md:grid-cols-3 gap-[1.5rem]">
              {GOOGLE_REVIEWS.map((review, index) => (
                <motion.article
                  key={review.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.55,
                    delay: index * 0.08,
                    ease: EASE_EDITORIAL,
                  }}
                  className="bg-[#120E0B] border border-white/10 p-[1.5rem] flex flex-col justify-between gap-[1.25rem]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-[0.5rem]">
                      <div
                        className="flex items-center gap-[0.2rem] text-[#DFA978]"
                        aria-label={`${review.rating} / 5`}
                      >
                        {Array.from({ length: 5 }).map((_, starIdx) => (
                          <Star
                            key={starIdx}
                            className={`w-[0.875rem] h-[0.875rem] ${
                              starIdx < review.rating
                                ? "fill-current"
                                : "opacity-25"
                            }`}
                          />
                        ))}
                      </div>
                      <Quote className="w-[1rem] h-[1rem] text-[#DFA978]/45 shrink-0" />
                    </div>

                    <p className="mt-[1rem] font-serif italic text-[1.125rem] leading-relaxed text-[#FAF7F2]/90">
                      “{review.quote[lang]}”
                    </p>
                  </div>

                  <div className="pt-[0.875rem] border-t border-white/10 flex items-end justify-between gap-[0.75rem]">
                    <div className="min-w-0">
                      <span className="block text-[0.875rem] font-medium text-[#FAF7F2] truncate">
                        {review.author}
                      </span>
                      <span className="block mt-[0.15rem] text-[0.6875rem] font-mono text-[#DFA978]/75">
                        {review.meta[lang]}
                      </span>
                    </div>
                    <span className="text-[0.6875rem] font-mono text-[#D6C8B4]/55 shrink-0">
                      {review.date[lang]}
                    </span>
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        {/* ==================== 5. READY TO VISIT BANNER + SOCIALS & GMAIL ==================== */}
        <section className="w-[100vw] bg-[#5D5650] text-[#FAF7F2] py-[3.5rem] sm:py-[4rem] border-y border-white/10">
          <div className="w-[92%] sm:w-[90%] max-w-[72rem] mx-auto flex flex-col lg:flex-row items-start lg:items-center justify-between gap-[1.75rem]">
            <div className="w-full lg:w-auto">
              <SplitWords
                as="h2"
                text={t.banner.title}
                className="font-serif text-[clamp(1.75rem,4vw,2.25rem)] font-semibold text-[#FAF7F2]"
              />
              <p className="mt-[0.5rem] text-[0.9375rem] text-[#FAF7F2]/85">
                {t.banner.subtitle}
              </p>

              <div className="mt-[1.25rem] flex flex-wrap items-center gap-x-[1.5rem] gap-y-[0.625rem] text-[0.8125rem] font-mono text-[#FAF7F2]">
                <a
                  href={MANCAFE_INFO.socials.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-[0.45rem] hover:underline underline-offset-4"
                >
                  <InstagramIcon className="w-[0.95rem] h-[0.95rem] shrink-0" />
                  <span>Instagram: {MANCAFE_INFO.socials.instagram}</span>
                </a>

                <a
                  href={MANCAFE_INFO.socials.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-[0.45rem] hover:underline underline-offset-4"
                >
                  <FacebookIcon className="w-[0.95rem] h-[0.95rem] shrink-0" />
                  <span>FB: {MANCAFE_INFO.socials.facebook}</span>
                </a>

                <a
                  href={`mailto:${MANCAFE_INFO.socials.gmail}`}
                  className="inline-flex items-center gap-[0.45rem] hover:underline underline-offset-4"
                >
                  <Mail className="w-[0.95rem] h-[0.95rem] shrink-0" />
                  <span>Gmail: {MANCAFE_INFO.socials.gmail}</span>
                </a>
              </div>
            </div>

            <motion.a
              href="#visit"
              onClick={(e) => scrollToSection(e, "#visit")}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-[0.625rem] border border-[#FAF7F2]/60 hover:bg-[#FAF7F2] hover:text-[#1C1613] px-[1.5rem] py-[1rem] min-h-[3rem] text-[0.75rem] font-medium uppercase tracking-[0.18em] rounded-[2px] transition-colors shrink-0"
            >
              <span>{t.banner.cta}</span>
              <ArrowRight className="w-[1rem] h-[1rem]" />
            </motion.a>
          </div>
        </section>

        {/* ==================== 6. ICON CONTACT STRIP ==================== */}
        <section className="w-[100vw] bg-[#1F1915] text-[#EAE1D3] py-[2.5rem] sm:py-[2.75rem] border-b border-white/10">
          <div className="w-[92%] sm:w-[90%] max-w-[72rem] mx-auto grid grid-cols-1 md:grid-cols-3 gap-[1.75rem] sm:gap-[2rem] text-[0.875rem]">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.5, ease: EASE_EDITORIAL }}
              className="flex items-center gap-[1rem]"
            >
              <div className="w-[2.75rem] h-[2.75rem] bg-[#C8A682] text-[#1C1613] flex items-center justify-center rounded-[2px] shrink-0">
                <Phone className="w-[1rem] h-[1rem]" />
              </div>
              <div>
                <span className="block text-[0.6875rem] font-mono uppercase tracking-wider text-[#D6C8B4]/60">
                  {t.contact.phone}
                </span>
                <span className="font-mono text-[#FAF7F2]">
                  {MANCAFE_INFO.phoneDisplay}
                </span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.5, delay: 0.08, ease: EASE_EDITORIAL }}
              className="flex items-center gap-[1rem]"
            >
              <div className="w-[2.75rem] h-[2.75rem] bg-[#C8A682] text-[#1C1613] flex items-center justify-center rounded-[2px] shrink-0">
                <Clock className="w-[1rem] h-[1rem]" />
              </div>
              <div>
                <span className="block text-[0.6875rem] font-mono uppercase tracking-wider text-[#D6C8B4]/60">
                  {t.contact.hours}
                </span>
                <span className="text-[#FAF7F2]">
                  {MANCAFE_INFO.openingHours[lang]}
                </span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.5, delay: 0.16, ease: EASE_EDITORIAL }}
              className="flex items-center gap-[1rem]"
            >
              <div className="w-[2.75rem] h-[2.75rem] bg-[#C8A682] text-[#1C1613] flex items-center justify-center rounded-[2px] shrink-0">
                <MapPin className="w-[1rem] h-[1rem]" />
              </div>
              <div>
                <span className="block text-[0.6875rem] font-mono uppercase tracking-wider text-[#D6C8B4]/60">
                  {t.contact.address}
                </span>
                <span className="text-[#FAF7F2]">
                  {MANCAFE_INFO.shortAddress}
                </span>
              </div>
            </motion.div>
          </div>
        </section>

        {/* ==================== 7. STATIC ZERO-LAG GRID LOCATION & RESERVATION ==================== */}
        <section
          id="visit"
          ref={visitSectionRef}
          className="relative overflow-hidden w-[100vw] py-[4.5rem] sm:py-[6rem] lg:py-[8rem] bg-[#120E0B] text-[#F6F1E9]"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_top,rgba(223,169,120,0.06),transparent_62%)]"
          />
          <div
            aria-hidden="true"
            className="visit-grid-base pointer-events-none absolute inset-0 z-0"
          />

          <div className="relative z-10 w-[92%] sm:w-[90%] max-w-[72rem] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-[2rem] sm:gap-[2.5rem] items-stretch">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.65, ease: EASE_EDITORIAL }}
              className="w-full lg:col-span-6 bg-[#191410]/94 border border-white/12 p-[1.5rem] sm:p-[2.25rem] flex flex-col justify-between space-y-[1.5rem]"
            >
              <div className="w-full">
                <SplitWords
                  as="h3"
                  text={MANCAFE_INFO.legalName}
                  className="mt-0 font-serif text-[clamp(1.6rem,3vw,1.875rem)] font-semibold text-[#FAF7F2]"
                />
                <p className="mt-[0.75rem] text-[0.9375rem] text-[#EAE1D3]/80 leading-relaxed">
                  {MANCAFE_INFO.address}
                </p>
                <p className="mt-[0.5rem] text-[0.75rem] font-mono text-[#D6C8B4]/60 break-words">
                  {t.visit.coordinates}: {MANCAFE_INFO.coordinates.label} (
                  {MANCAFE_INFO.plusCode})
                </p>
              </div>

              <div
                data-cursor-suspend="true"
                className="w-full h-[15rem] sm:h-[16rem] bg-[#120E0B] border border-white/10 overflow-hidden"
              >
                <iframe
                  title="ManCafe Medan Deli Map Location"
                  src={`https://maps.google.com/maps?q=${MANCAFE_INFO.coordinates.lat},${MANCAFE_INFO.coordinates.lng}&z=16&output=embed`}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="w-full h-full border-0 grayscale contrast-110 invert-[0.88] hue-rotate-180 opacity-90"
                />
              </div>

              <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-[0.875rem]">
                <motion.a
                  href={MANCAFE_INFO.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full inline-flex items-center justify-center gap-[0.5rem] bg-[#FAF7F2] hover:bg-[#EAE1D3] text-[#120E0B] px-[1.25rem] py-[0.875rem] min-h-[2.875rem] text-[0.75rem] font-medium uppercase tracking-[0.14em] rounded-[2px] transition-colors"
                >
                  <Navigation className="w-[0.875rem] h-[0.875rem]" />
                  <span>{t.visit.googleMaps}</span>
                  <ExternalLink className="w-[0.875rem] h-[0.875rem] opacity-65" />
                </motion.a>

                <motion.button
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleCopyAddress}
                  className="w-full inline-flex items-center justify-center gap-[0.5rem] border border-white/20 hover:border-white/45 text-[#FAF7F2] px-[1.25rem] py-[0.875rem] min-h-[2.875rem] text-[0.75rem] font-medium uppercase tracking-[0.14em] rounded-[2px] transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="w-[0.875rem] h-[0.875rem] text-emerald-400" />
                      <span className="text-emerald-300">{t.visit.copied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-[0.875rem] h-[0.875rem] text-[#DFA978]" />
                      <span>{t.visit.copyAddress}</span>
                    </>
                  )}
                </motion.button>
              </div>
            </motion.div>

            <motion.div
              data-cursor-theme="light"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.65, delay: 0.12, ease: EASE_EDITORIAL }}
              className="w-full lg:col-span-6 bg-[#FAF7F2] text-[#1C1613] p-[1.5rem] sm:p-[2.25rem] flex flex-col justify-between space-y-[1.25rem] shadow-[0_24px_60px_rgba(0,0,0,0.45)]"
            >
              <div className="w-full space-y-[1.125rem]">
                <div>
                  <span className="text-[0.75rem] font-mono uppercase tracking-[0.2em] text-[#9E5A36]">
                    {t.visit.waEyebrow}
                  </span>
                  <SplitWords
                    as="h3"
                    text={t.visit.waTitle}
                    className="mt-[0.375rem] font-serif text-[clamp(1.6rem,3vw,1.875rem)] font-semibold text-[#1C1613]"
                  />
                </div>

                <div className="w-full grid grid-cols-3 gap-[0.5rem]">
                  {(["wfc", "hangout", "preorder"] as const).map((intentId) => (
                    <motion.button
                      key={intentId}
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setIntent(intentId)}
                      className={`w-full py-[0.65rem] px-[0.5rem] min-h-[2.625rem] text-[0.6875rem] sm:text-[0.75rem] font-medium uppercase tracking-wider border rounded-[2px] transition-colors ${
                        intent === intentId
                          ? "bg-[#1C1613] text-[#FAF7F2] border-[#1C1613]"
                          : "bg-[#F2ECE1] text-[#1C1613] border-[#1C1613]/15 hover:bg-[#E7DEC8]"
                      }`}
                    >
                      {t.visit.intents[intentId]}
                    </motion.button>
                  ))}
                </div>

                <div>
                  <span className="block text-[0.6875rem] font-mono uppercase tracking-wider text-[#1C1613]/70 mb-[0.45rem]">
                    {t.visit.partyLabel}
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-[0.45rem]">
                    {t.visit.guests.map((option, idx) => (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setGuestIndex(idx)}
                        className={`py-[0.55rem] px-[0.5rem] min-h-[2.45rem] text-[0.75rem] font-medium border rounded-[2px] transition-colors ${
                          guestIndex === idx
                            ? "bg-[#9E5A36] text-[#FAF7F2] border-[#9E5A36]"
                            : "bg-[#F2ECE1] text-[#1C1613] border-[#1C1613]/15 hover:bg-[#E7DEC8]"
                        }`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-[0.55rem]">
                  <div className="flex items-center justify-between gap-[0.5rem]">
                    <span className="text-[0.6875rem] font-mono uppercase tracking-wider text-[#1C1613]/70">
                      {t.visit.arrivalLabel}
                    </span>
                    <span className="text-[0.6875rem] font-mono text-[#9E5A36]">
                      {t.visit.openShort}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-[0.45rem]">
                    {(["today", "tomorrow", "custom"] as const).map((dayId) => (
                      <button
                        key={dayId}
                        type="button"
                        onClick={() => setArrivalDayMode(dayId)}
                        className={`py-[0.55rem] px-[0.5rem] min-h-[2.45rem] text-[0.75rem] font-medium border rounded-[2px] transition-colors ${
                          arrivalDayMode === dayId
                            ? "bg-[#1C1613] text-[#FAF7F2] border-[#1C1613]"
                            : "bg-[#F2ECE1] text-[#1C1613] border-[#1C1613]/15 hover:bg-[#E7DEC8]"
                        }`}
                      >
                        {t.visit.days[dayId]}
                      </button>
                    ))}
                  </div>

                  {arrivalDayMode === "custom" && (
                    <div className="relative w-full">
                      <Calendar className="w-[0.95rem] h-[0.95rem] text-[#9E5A36] absolute left-[0.75rem] top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="date"
                        value={customDate}
                        min={getTodayIsoDate()}
                        onChange={(e) => setCustomDate(e.target.value)}
                        className="w-full bg-[#F2ECE1] border border-[#1C1613]/20 pl-[2.25rem] pr-[0.75rem] py-[0.55rem] min-h-[2.65rem] text-[1rem] sm:text-[0.875rem] font-mono text-[#1C1613] rounded-[2px] focus:outline-none focus:border-[#9E5A36]"
                      />
                    </div>
                  )}

                  <div className="w-full flex flex-col sm:flex-row items-stretch sm:items-center gap-[0.5rem]">
                    <div className="relative w-full sm:w-[42%] shrink-0">
                      <Clock className="w-[0.95rem] h-[0.95rem] text-[#9E5A36] absolute left-[0.75rem] top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="time"
                        aria-label={t.visit.arrivalLabel}
                        min="09:00"
                        max="23:00"
                        value={arrivalClock}
                        onChange={(e) => setArrivalClock(e.target.value)}
                        className="w-full bg-[#F2ECE1] border border-[#1C1613]/25 pl-[2.25rem] pr-[0.65rem] py-[0.55rem] min-h-[2.65rem] text-[1rem] sm:text-[0.875rem] font-mono font-medium text-[#1C1613] rounded-[2px] focus:outline-none focus:border-[#9E5A36]"
                      />
                    </div>

                    <div className="w-full grid grid-cols-5 gap-[0.35rem]">
                      <button
                        type="button"
                        onClick={() => {
                          setArrivalDayMode("today");
                          setArrivalClock(getPlus30MinsClock());
                        }}
                        className="py-[0.55rem] px-[0.25rem] min-h-[2.65rem] text-[0.6875rem] font-mono font-medium bg-[#F2ECE1] hover:bg-[#E7DEC8] text-[#9E5A36] border border-[#9E5A36]/30 rounded-[2px] transition-colors"
                      >
                        +30m
                      </button>

                      {QUICK_CLOCK_SLOTS.map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setArrivalClock(slot)}
                          className={`py-[0.55rem] px-[0.25rem] min-h-[2.65rem] text-[0.6875rem] font-mono font-medium border rounded-[2px] transition-colors ${
                            arrivalClock === slot
                              ? "bg-[#1C1613] text-[#FAF7F2] border-[#1C1613]"
                              : "bg-[#F2ECE1] text-[#1C1613] border-[#1C1613]/15 hover:bg-[#E7DEC8]"
                          }`}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="w-full">
                  <label className="block text-[0.6875rem] font-mono uppercase tracking-wider text-[#1C1613]/70 mb-[0.375rem]">
                    {t.visit.nameLabel}
                  </label>
                  <input
                    type="text"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder={t.visit.namePlaceholder}
                    className="w-full bg-[#F2ECE1] border border-[#1C1613]/20 px-[0.75rem] py-[0.625rem] min-h-[2.75rem] text-[1rem] sm:text-[0.875rem] text-[#1C1613] rounded-[2px] focus:outline-none focus:border-[#9E5A36]"
                  />
                </div>

                {orderItems.length > 0 && (
                  <div className="w-full bg-[#F2ECE1] border border-[#9E5A36]/40 p-[0.875rem] text-[0.75rem] space-y-[0.45rem]">
                    <div className="flex items-center justify-between gap-[0.5rem] font-medium text-[#1C1613]">
                      <span>
                        {t.visit.selectedItemsPrefix} ({orderItems.length}{" "}
                        {t.visit.typesUnit} • Est. IDR{" "}
                        {totalEstimate.toLocaleString(
                          lang === "id" ? "id-ID" : "en-US",
                        )}
                        )
                      </span>
                      <button
                        type="button"
                        onClick={() => setCart({})}
                        className="inline-flex items-center gap-[0.25rem] text-red-700 hover:underline shrink-0"
                      >
                        <Trash2 className="w-[0.75rem] h-[0.75rem]" />
                        <span>{t.visit.clear}</span>
                      </button>
                    </div>
                    <ul className="space-y-[0.25rem] text-[#1C1613]/80">
                      {orderItems.map(({ item, entry }) => {
                        const specs = formatEntrySpecs(item, entry, lang);
                        return (
                          <li key={item.id}>
                            <span className="font-medium text-[#1C1613]">
                              {item.name} ({entry.quantity}x)
                            </span>
                            {specs ? (
                              <span className="text-[#1C1613]/65">
                                {" "}
                                — {specs}
                              </span>
                            ) : null}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}

                <div className="w-full bg-[#120E0B] text-[#EAE1D3] p-[0.875rem] text-[0.75rem] font-mono leading-relaxed whitespace-pre-line break-words">
                  {formattedWhatsappMessage}
                </div>
              </div>

              <motion.a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="w-full inline-flex items-center justify-center gap-[0.625rem] bg-[#1F7A4C] hover:bg-[#19663F] text-white px-[1.5rem] py-[1rem] min-h-[3rem] text-[0.75rem] font-medium uppercase tracking-[0.16em] rounded-[2px] transition-colors"
              >
                <MessageCircle className="w-[1rem] h-[1rem]" />
                <span>{t.visit.sendWa}</span>
              </motion.a>
            </motion.div>
          </div>
        </section>
      </main>

      {/* ==================== MOBILE FLOATING ORDER BAR ==================== */}
      <AnimatePresence>
        {totalSelectedCount > 0 && !hideFloatingBar && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ duration: 0.3, ease: EASE_EDITORIAL }}
            className="md:hidden fixed bottom-[0.875rem] inset-x-[4%] z-[45]"
          >
            <button
              type="button"
              onClick={() => scrollToTarget("#visit")}
              className="w-full flex items-center justify-between gap-[0.75rem] bg-[#1A1410]/96 border border-[#DFA978]/50 text-[#FAF7F2] px-[1rem] py-[0.8rem] rounded-[3px] shadow-[0_12px_32px_rgba(0,0,0,0.55)] active:scale-[0.99] transition-transform"
            >
              <div className="flex flex-col items-start text-left">
                <span className="font-mono text-[0.75rem] font-medium text-[#FAF7F2] tabular-nums">
                  {totalSelectedCount} {t.floatingBar.itemUnit} •{" "}
                  {formatCompactK(totalEstimate)}
                </span>
              </div>

              <span className="inline-flex items-center gap-[0.375rem] bg-[#9E5A36] text-[#FAF7F2] px-[0.75rem] py-[0.45rem] rounded-[2px] text-[0.6875rem] font-medium uppercase tracking-[0.1em] shrink-0">
                <span>{t.floatingBar.continue}</span>
                <ArrowRight className="w-[0.85rem] h-[0.85rem]" />
              </span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ==================== FULL-SCREEN ARCHITECTURAL FOOTER ==================== */}
      <footer
        ref={footerRef}
        className="w-[100vw] bg-[#0B0907] text-[#D6C8B4]/75 border-t border-white/10 py-[3.5rem] sm:py-[4rem]"
      >
        <div className="w-[92%] sm:w-[90%] max-w-[72rem] mx-auto grid grid-cols-1 md:grid-cols-12 gap-[2.25rem] sm:gap-[2.5rem] pb-[3rem] border-b border-white/10">
          <div className="md:col-span-5">
            <div className="inline-flex items-center gap-[0.75rem]">
              <ManCafeLogo
                clipId="footer-logo-clip"
                className="w-[2.25rem] h-[2.25rem] shrink-0"
              />
              <span className="font-serif text-[1.875rem] font-semibold text-[#FAF7F2]">
                {MANCAFE_INFO.brandName}
              </span>
            </div>
            <p className="mt-[1rem] text-[0.875rem] text-[#D6C8B4]/70 leading-relaxed max-w-[24rem]">
              {MANCAFE_INFO.legalName} — {t.footer.tagline}
            </p>
          </div>

          <div className="md:col-span-3 space-y-[0.5rem] text-[0.75rem]">
            <p className="font-mono uppercase tracking-[0.2em] text-[#DFA978]">
              {t.footer.navTitle}
            </p>
            <ul className="space-y-[0.625rem] pt-[0.375rem]">
              <li>
                <a
                  href="#home"
                  onClick={(e) => scrollToSection(e, "#home")}
                  className="hover:text-[#FAF7F2] transition-colors"
                >
                  {t.nav.home}
                </a>
              </li>
              <li>
                <a
                  href="#highlights"
                  onClick={(e) => scrollToSection(e, "#highlights")}
                  className="hover:text-[#FAF7F2] transition-colors"
                >
                  {t.nav.highlights}
                </a>
              </li>
              <li>
                <a
                  href="#menu"
                  onClick={(e) => scrollToSection(e, "#menu")}
                  className="hover:text-[#FAF7F2] transition-colors"
                >
                  {t.footer.navMenu}
                </a>
              </li>
              <li>
                <a
                  href="#reviews"
                  onClick={(e) => scrollToSection(e, "#reviews")}
                  className="hover:text-[#FAF7F2] transition-colors"
                >
                  {t.nav.reviews}
                </a>
              </li>
              <li>
                <a
                  href="#visit"
                  onClick={(e) => scrollToSection(e, "#visit")}
                  className="hover:text-[#FAF7F2] transition-colors"
                >
                  {t.footer.navVisit}
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-[0.5rem] text-[0.75rem]">
            <p className="font-mono uppercase tracking-[0.2em] text-[#DFA978]">
              {t.footer.visitTitle}
            </p>
            <p className="pt-[0.375rem] leading-relaxed">
              {MANCAFE_INFO.address}
            </p>
            <p className="font-mono text-[#FAF7F2] pt-[0.375rem]">
              WA: {MANCAFE_INFO.phoneDisplay} • {MANCAFE_INFO.website}
            </p>
          </div>
        </div>

        <div className="w-[92%] sm:w-[90%] max-w-[72rem] mx-auto pt-[2rem] flex flex-col sm:flex-row items-center justify-between gap-[1rem] text-[0.75rem] text-[#D6C8B4]/50 text-center sm:text-left">
          <span>
            © {new Date().getFullYear()} {MANCAFE_INFO.legalName}.{" "}
            {t.footer.rights}
          </span>
          <span>{t.footer.city}</span>
        </div>
      </footer>
    </div>
  );
}

export default App;