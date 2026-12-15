import { useEffect, useMemo, useRef, useState } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion } from "motion/react";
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
  Moon,
  Navigation,
  Phone,
  Plus,
  Sparkles,
  Sun,
  Trash2,
} from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

// ============================================================================
// 1. MANCAFE MEDAN DATA
// ============================================================================

type MenuCategory =
  | "All"
  | "Signature Coffee"
  | "Manual Brew"
  | "Non-Coffee"
  | "Light Bites";
type VisitIntent = "wfc" | "hangout" | "preorder";
type ArrivalDayMode = "today" | "tomorrow" | "custom";

interface MenuItem {
  id: string;
  name: string;
  category: Exclude<MenuCategory, "All">;
  price: number;
  priceLabel: string;
  description: string;
  notes: string[];
  temperature: "Iced" | "Hot" | "Hot / Iced";
}

interface HighlightPillar {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  description: string;
  morningAtmosphere: string;
  eveningAtmosphere: string;
  metaBadge: string;
  amenities: string[];
  morningImageUrl: string;
  eveningImageUrl: string;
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
  openingHours: "Daily: 09:00 AM – 11:00 PM WIB",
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
  "https://img.magnific.com/free-photo/closeup-coffee-machine_53876-42967.jpg?semt=ais_hybrid&w=740&q=80";

const HERO_FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=1800&q=85";

const HIGHLIGHT_PILLARS: HighlightPillar[] = [
  {
    id: "work-study-friendly",
    number: "01",
    title: "Work & Study Friendly",
    subtitle: "Productive & Connected",
    description:
      "Spacious tables with fast Wi-Fi, easy-to-reach power outlets, and cool air conditioning—made for comfortable laptop work, studying, or casual meetings.",
    morningAtmosphere:
      "Natural morning light and a calm atmosphere—great for getting work done over your first cup of coffee.",
    eveningAtmosphere:
      "Soft, warm pendant lighting keeps you focused through the evening without straining your eyes.",
    metaBadge: "Wi-Fi & Power Outlets",
    amenities: [
      "Stable Wi-Fi",
      "Accessible Power Outlets",
      "Cool Air Conditioning",
    ],
    morningImageUrl:
      "https://images.unsplash.com/photo-1521017432531-fbd92d768814?auto=format&fit=crop&w=1000&q=85",
    eveningImageUrl:
      "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1000&q=85",
  },
  {
    id: "open-till-late",
    number: "02",
    title: "Open Till Late",
    subtitle: "09:00 AM – 11:00 PM WIB",
    description:
      "Whether you stop by for a quick morning espresso or hang out with friends after work, we are open daily from 9:00 AM to 11:00 PM so you never feel rushed.",
    morningAtmosphere:
      "Start your day at an easy pace from 9:00 AM with freshly brewed coffee and light breakfast bites.",
    eveningAtmosphere:
      "Cozy evening lights create a relaxed space to unwind and catch up with friends until 11:00 PM.",
    metaBadge: "14 Hours Daily",
    amenities: [
      "Open Daily 9 AM – 11 PM",
      "Unhurried Seating",
      "Dine-In & Takeaway",
    ],
    morningImageUrl:
      "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1000&q=85",
    eveningImageUrl:
      "https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=1000&q=85",
  },
  {
    id: "easy-access-parking",
    number: "03",
    title: "Easy Access & Parking",
    subtitle: "Strategic Medan Deli Spot",
    description:
      "Located right on Jl. Alumunium I in Tanjung Mulia, Medan Deli, with direct main-road access and convenient parking for both motorcycles and cars.",
    morningAtmosphere:
      "Convenient roadside access on Jl. Alumunium I makes morning coffee runs and breakfast stops effortless.",
    eveningAtmosphere:
      "A well-lit storefront and easy parking make evening meetups in Medan Deli simple and stress-free.",
    metaBadge: "Jl. Alumunium I, Medan Deli",
    amenities: [
      "Easy Roadside Access",
      "Convenient Parking",
      "Central Medan Deli",
    ],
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
    price: 28000,
    priceLabel: "IDR 28K",
    description:
      "Double shot of Sumatran Arabica house-blend with chilled fresh milk and aromatic organic palm sugar reduction.",
    notes: ["Caramel Palm Sugar", "Creamy", "Low Acidity"],
    temperature: "Iced",
  },
  {
    id: "white-bar-cortado",
    name: "White Bar Piccolo / Cortado",
    category: "Signature Coffee",
    price: 26000,
    priceLabel: "IDR 26K",
    description:
      "A balanced ratio of rich ristretto and velvety steamed milk, highlighting dark chocolate and roasted hazelnut notes.",
    notes: ["Dark Chocolate", "Roasted Hazelnut", "Silky"],
    temperature: "Hot",
  },
  {
    id: "sumatra-v60",
    name: "Manual Brew V60 — Karo / Gayo",
    category: "Manual Brew",
    price: 32000,
    priceLabel: "IDR 32K",
    description:
      "Hand-poured per cup to extract bright tropical fruit clarity, subtle spice, and a clean, sweet finish.",
    notes: ["Citrus Peel", "Brown Sugar", "Clean Finish"],
    temperature: "Hot / Iced",
  },
  {
    id: "japanese-iced-coffee",
    name: "Japanese Iced Pour-Over",
    category: "Manual Brew",
    price: 34000,
    priceLabel: "IDR 34K",
    description:
      "Hot extraction brewed directly over crystal ice to lock in delicate floral aromatics without lingering bitterness.",
    notes: ["Floral", "Berry", "Crisp & Bright"],
    temperature: "Iced",
  },
  {
    id: "ceremonial-matcha",
    name: "Uji Matcha Oat Latte",
    category: "Non-Coffee",
    price: 33000,
    priceLabel: "IDR 33K",
    description:
      "Ceremonial-grade Uji matcha whisked by hand with a bamboo chasen and folded into creamy oat milk.",
    notes: ["Umami", "Creamy", "Earthy Sweet"],
    temperature: "Hot / Iced",
  },
  {
    id: "cascara-spiced-tonic",
    name: "Cascara & Lemon Herb Cooler",
    category: "Non-Coffee",
    price: 27000,
    priceLabel: "IDR 27K",
    description:
      "Sun-dried coffee cherry husk infusion balanced with fresh-squeezed lemon and crisp sparkling water.",
    notes: ["Tamarind", "Zesty Lemon", "Sparkling"],
    temperature: "Iced",
  },
  {
    id: "butter-croissant-kaya",
    name: "Warm Croissant & Medan Kaya",
    category: "Light Bites",
    price: 29000,
    priceLabel: "IDR 29K",
    description:
      "Flaky, layered butter croissant baked warm to order and served with house-made pandan coconut jam.",
    notes: ["Flaky Butter", "Pandan Kaya", "Warm"],
    temperature: "Hot",
  },
  {
    id: "truffle-cassava-fries",
    name: "Garlic Cassava & Roa Chili",
    category: "Light Bites",
    price: 25000,
    priceLabel: "IDR 25K",
    description:
      "Tender-inside, crisp-outside golden cassava seasoned with aromatic garlic and served with smoky chili dip.",
    notes: ["Savory Garlic", "Crispy Outside", "Sharing"],
    temperature: "Hot",
  },
];

const CATEGORIES: MenuCategory[] = [
  "All",
  "Signature Coffee",
  "Manual Brew",
  "Non-Coffee",
  "Light Bites",
];

const GUEST_OPTIONS = ["1 Guest", "2 Guests", "3 – 4 Guests", "5+ Guests"];

const QUICK_CLOCK_SLOTS = ["11:00", "15:00", "19:30", "21:00"];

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

// ============================================================================
// 2. GSAP WORD-BY-WORD REVEAL COMPONENT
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
  const words = useMemo(() => text.split(" "), [text]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced) return;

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
            stagger: 0.055,
            ease: "power3.out",
            ...(triggerOnScroll
              ? {
                  scrollTrigger: {
                    trigger: el,
                    start: "top 88%",
                    once: true,
                  },
                }
              : {
                  delay: 0.12,
                }),
          },
        );
      }, el);
    } catch {
      // Fallback safely if GSAP context fails
    }

    return () => {
      ctx?.revert();
    };
  }, [text, triggerOnScroll]);

  return (
    <Tag ref={containerRef} className={className}>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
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
// 3. CUSTOM SVG ICONS & SAFE IMAGE COMPONENT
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
// 4. MAIN PAGE COMPONENT
// ============================================================================

export function App() {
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
  const [selectedIds, setSelectedIds] = useState<Record<string, number>>({});
  const [copied, setCopied] = useState(false);
  const [intent, setIntent] = useState<VisitIntent>("wfc");
  const [guestName, setGuestName] = useState("");
  const [guestCount, setGuestCount] = useState("2 Guests");

  // Flexible Arrival Day & Custom Clock State
  const [arrivalDayMode, setArrivalDayMode] = useState<ArrivalDayMode>("today");
  const [customDate, setCustomDate] = useState<string>(() => getTodayIsoDate());
  const [arrivalClock, setArrivalClock] = useState<string>("16:00");

  const lenisRef = useRef<Lenis | null>(null);
  const heroBgRef = useRef<HTMLDivElement>(null);

  // Switch Day / Night with Center Radial Expanding Circle behind content
  const handleMoodSwitch = (nextMood: "morning" | "evening") => {
    if (nextMood === lightingMood) return;
    setBaseMood(lightingMood);
    setLightingMood(nextMood);
    setMoodTransitionKey((prev) => prev + 1);
  };

  // Initialize Lenis Smooth Scroll + GSAP ScrollTrigger sync
  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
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
        if (heroBgRef.current) {
          gsap.to(heroBgRef.current, {
            yPercent: 12,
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

  const scrollToSection = (
    e: React.MouseEvent<HTMLAnchorElement>,
    targetId: string,
  ) => {
    const targetEl = document.querySelector(targetId);
    if (!targetEl) return;
    e.preventDefault();
    if (lenisRef.current) {
      lenisRef.current.scrollTo(targetEl as HTMLElement, { offset: -88 });
    } else {
      targetEl.scrollIntoView({ behavior: "smooth" });
    }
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
    return Object.entries(selectedIds)
      .filter(([, qty]) => qty > 0)
      .map(([id, quantity]) => ({
        item: MENU_ITEMS.find((m) => m.id === id)!,
        quantity,
      }))
      .filter((entry) => Boolean(entry.item));
  }, [selectedIds]);

  const totalSelectedCount = useMemo(
    () => orderItems.reduce((acc, cur) => acc + cur.quantity, 0),
    [orderItems],
  );

  const totalEstimate = useMemo(
    () =>
      orderItems.reduce(
        (sum, entry) => sum + entry.item.price * entry.quantity,
        0,
      ),
    [orderItems],
  );

  const formattedArrivalDisplay = useMemo(() => {
    let dayLabel = "Today";
    if (arrivalDayMode === "tomorrow") {
      dayLabel = "Tomorrow";
    } else if (arrivalDayMode === "custom" && customDate) {
      const parsed = new Date(`${customDate}T00:00:00`);
      if (!Number.isNaN(parsed.getTime())) {
        dayLabel = parsed.toLocaleDateString("en-GB", {
          day: "numeric",
          month: "short",
          year: "numeric",
        });
      }
    }
    const cleanClock = arrivalClock.trim() || "16:00";
    return `${dayLabel}, ${cleanClock} WIB`;
  }, [arrivalDayMode, customDate, arrivalClock]);

  const formattedWhatsappMessage = useMemo(() => {
    const trimmedName = guestName.trim();
    const guestLabel = trimmedName.length > 0 ? trimmedName : "ManCafe Guest";
    const intentLabel =
      intent === "wfc"
        ? "WFC / Work Table Reservation"
        : intent === "hangout"
          ? "Casual Table Reservation"
          : "Pickup Pre-Order";

    const lines = [
      `Hello *ManCafe Medan* 👋`,
      `I'm *${guestLabel}* and would like to request a *${intentLabel}*:`,
      ``,
      `• Guests: ${guestCount}`,
      `• Arrival: ${formattedArrivalDisplay}`,
    ];

    if (orderItems.length > 0) {
      lines.push(``, `*Selected Menu:*`);
      orderItems.forEach(({ item, quantity }) => {
        lines.push(`- ${item.name} (${quantity}x)`);
      });
      lines.push(`Est. Total: IDR ${totalEstimate.toLocaleString("en-US")}`);
    }

    lines.push(``, `Please confirm availability. Thank you!`);
    return lines.join("\n");
  }, [
    guestName,
    intent,
    guestCount,
    formattedArrivalDisplay,
    orderItems,
    totalEstimate,
  ]);

  const whatsappUrl = `https://wa.me/${MANCAFE_INFO.whatsappNumber}?text=${encodeURIComponent(
    formattedWhatsappMessage,
  )}`;

  const handleToggleItem = (item: MenuItem) => {
    setSelectedIds((prev) => ({
      ...prev,
      [item.id]: (prev[item.id] ?? 0) + 1,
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
      {/* Root Font & Editorial Typography Pairing */}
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
      `}</style>

      {/* ==================== RESPONSIVE ARCHITECTURAL NAVBAR ==================== */}
      <header
        className={`sticky top-0 z-50 w-[100vw] transition-all duration-300 border-b ${
          scrolled
            ? "bg-[#120E0B]/95 backdrop-blur-md border-white/10"
            : "bg-[#120E0B]/85 backdrop-blur-sm border-white/5"
        }`}
      >
        <div className="w-[92%] sm:w-[90%] max-w-[72rem] mx-auto h-[4.75rem] sm:h-[5rem] flex items-center justify-between gap-[1rem]">
          <a
            href="#home"
            onClick={(e) => scrollToSection(e, "#home")}
            className="inline-flex items-center gap-[0.65rem] sm:gap-[0.75rem] group shrink-0"
          >
            <ManCafeLogo
              clipId="navbar-logo-clip"
              className="w-[2.15rem] h-[2.15rem] sm:w-[2.5rem] sm:h-[2.5rem] shrink-0 transition-transform duration-300 group-hover:scale-105"
            />
            <span className="font-serif text-[1.65rem] sm:text-[2rem] font-semibold tracking-tight text-[#FAF7F2] group-hover:text-[#DFA978] transition-colors">
              {MANCAFE_INFO.brandName}
            </span>
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-[2.5rem] text-[0.75rem] font-medium uppercase tracking-[0.18em] text-[#EAE1D3]/80">
            <a
              href="#home"
              onClick={(e) => scrollToSection(e, "#home")}
              className="hover:text-[#DFA978] transition-colors"
            >
              Home
            </a>
            <a
              href="#highlights"
              onClick={(e) => scrollToSection(e, "#highlights")}
              className="hover:text-[#DFA978] transition-colors"
            >
              Highlights
            </a>
            <a
              href="#menu"
              onClick={(e) => scrollToSection(e, "#menu")}
              className="hover:text-[#DFA978] transition-colors"
            >
              Menu
            </a>
            <a
              href="#visit"
              onClick={(e) => scrollToSection(e, "#visit")}
              className="hover:text-[#DFA978] transition-colors"
            >
              Visit
            </a>
          </nav>

          <motion.a
            href="#visit"
            onClick={(e) => scrollToSection(e, "#visit")}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            className="inline-flex items-center justify-center gap-[0.5rem] bg-[#9E5A36] hover:bg-[#B56A42] text-[#FAF7F2] px-[1rem] sm:px-[1.25rem] py-[0.65rem] sm:py-[0.75rem] min-h-[2.625rem] text-[0.6875rem] sm:text-[0.75rem] font-medium uppercase tracking-[0.15em] rounded-[2px] transition-colors shrink-0"
          >
            <span>
              {totalSelectedCount > 0
                ? `Order (${totalSelectedCount})`
                : "Reserve Table"}
            </span>
          </motion.a>
        </div>

        {/* Mobile Quick-Jump Strip */}
        <nav
          aria-label="Mobile navigation"
          className="md:hidden w-full border-t border-white/10 bg-[#120E0B]/95"
        >
          <div className="w-[92%] mx-auto py-[0.55rem] flex items-center justify-between gap-[0.5rem] text-[0.6875rem] font-mono uppercase tracking-[0.16em] text-[#EAE1D3]/80">
            <a
              href="#home"
              onClick={(e) => scrollToSection(e, "#home")}
              className="py-[0.25rem] hover:text-[#DFA978] transition-colors"
            >
              Home
            </a>
            <a
              href="#highlights"
              onClick={(e) => scrollToSection(e, "#highlights")}
              className="py-[0.25rem] hover:text-[#DFA978] transition-colors"
            >
              Highlights
            </a>
            <a
              href="#menu"
              onClick={(e) => scrollToSection(e, "#menu")}
              className="py-[0.25rem] hover:text-[#DFA978] transition-colors"
            >
              Menu
            </a>
            <a
              href="#visit"
              onClick={(e) => scrollToSection(e, "#visit")}
              className="py-[0.25rem] text-[#DFA978] font-medium"
            >
              Visit &amp; Map
            </a>
          </div>
        </nav>
      </header>

      <main className="w-full">
        {/* ==================== 1. FULL-SCREEN HERO ==================== */}
        <section
          id="home"
          className="relative w-[100vw] min-h-[86svh] sm:min-h-[88vh] flex items-center overflow-hidden bg-[#120E0B]"
        >
          <div
            ref={heroBgRef}
            className="absolute inset-0 -top-[2.5rem] -bottom-[2.5rem] w-full"
          >
            <SafeImage
              src={HERO_IMAGE}
              fallbackSrc={HERO_FALLBACK_IMAGE}
              alt="Espresso machine and fresh coffee extraction at ManCafe"
              className="w-full h-full object-cover object-center scale-105"
            />
          </div>

          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#120E0B] via-[#120E0B]/88 to-[#120E0B]/35"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#120E0B] via-transparent to-[#120E0B]/40"
          />

          <div className="relative z-10 w-[92%] sm:w-[90%] max-w-[72rem] mx-auto py-[4.5rem] sm:py-[6rem]">
            <div className="w-full max-w-[36rem]">
              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, ease: EASE_EDITORIAL }}
                className="text-[0.75rem] font-mono uppercase tracking-[0.26em] text-[#DFA978]"
              >
                Welcome to ManCafe
              </motion.p>

              <SplitWords
                as="h1"
                text="Warm Brews, Quiet Spaces."
                triggerOnScroll={false}
                className="mt-[1rem] font-serif text-[clamp(2.5rem,8vw,4.5rem)] font-semibold leading-[1.05] tracking-tight text-[#FAF7F2]"
              />

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.8,
                  delay: 0.35,
                  ease: EASE_EDITORIAL,
                }}
                className="mt-[1.35rem] text-[1rem] sm:text-[1.125rem] text-[#EAE1D3]/85 leading-relaxed font-light w-full max-w-[32rem]"
              >
                A welcoming neighborhood coffee house in Medan Deli—crafted for
                unhurried brews, focused laptop sessions, or late-evening
                catch-ups.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.8,
                  delay: 0.45,
                  ease: EASE_EDITORIAL,
                }}
                className="mt-[2.25rem] flex flex-col sm:flex-row items-stretch sm:items-center gap-[0.875rem] sm:gap-[1rem] w-full sm:w-auto"
              >
                <motion.a
                  href="#visit"
                  onClick={(e) => scrollToSection(e, "#visit")}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full sm:w-auto inline-flex items-center justify-center bg-[#9E5A36] hover:bg-[#B56A42] text-[#FAF7F2] px-[1.75rem] py-[1rem] min-h-[3rem] text-[0.75rem] font-medium uppercase tracking-[0.18em] rounded-[2px] transition-colors"
                >
                  Reserve a Table
                </motion.a>

                <motion.a
                  href="#highlights"
                  onClick={(e) => scrollToSection(e, "#highlights")}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full sm:w-auto inline-flex items-center justify-center bg-[#FAF7F2] hover:bg-[#EAE1D3] text-[#120E0B] px-[1.75rem] py-[1rem] min-h-[3rem] text-[0.75rem] font-medium uppercase tracking-[0.18em] rounded-[2px] transition-colors"
                >
                  Explore Highlights
                </motion.a>
              </motion.div>
            </div>
          </div>
        </section>

        {/* ==================== 2. RADIAL CIRCLE EXPANSION DAY / NIGHT SHOWCASE ==================== */}
        <section
          id="highlights"
          className={`relative overflow-hidden w-[100vw] py-[4.5rem] sm:py-[6rem] lg:py-[8rem] ${
            baseMood === "evening" ? "bg-[#17120E]" : "bg-[#FAF7F2]"
          } ${isEvening ? "text-[#F6F1E9]" : "text-[#1C1613]"}`}
        >
          {/* Expanding Center Circle Layer (Behind Text & Images) */}
          <motion.div
            key={moodTransitionKey}
            aria-hidden="true"
            initial={
              moodTransitionKey === 0
                ? { clipPath: "circle(150% at 50% 50%)" }
                : { clipPath: "circle(0% at 50% 50%)" }
            }
            animate={{ clipPath: "circle(150% at 50% 50%)" }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            onAnimationComplete={() => setBaseMood(lightingMood)}
            className={`pointer-events-none absolute inset-0 z-0 ${
              isEvening ? "bg-[#17120E]" : "bg-[#FAF7F2]"
            }`}
          />

          <div className="relative z-10 w-[92%] sm:w-[90%] max-w-[72rem] mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-[1.75rem] pb-[3rem] sm:pb-[3.5rem]">
              <div className="w-full max-w-[32rem]">
                <SplitWords
                  as="h2"
                  text="Built around comfort, convenience, and unhurried stays."
                  className={`mt-0 font-serif text-[clamp(2rem,5vw,2.75rem)] font-semibold leading-[1.12] transition-colors duration-500 ${
                    isEvening ? "text-[#FAF7F2]" : "text-[#1C1613]"
                  }`}
                />

                <div
                  className={`mt-[1.5rem] w-[4rem] h-[2px] transition-colors duration-500 ${
                    isEvening ? "bg-[#DFA978]" : "bg-[#1C1613]"
                  }`}
                />
              </div>

              {/* Day / Night Mode Switcher */}
              <div className="flex flex-col sm:items-end gap-[0.625rem] w-full sm:w-auto">
                <span
                  className={`text-[0.75rem] font-mono tracking-wide transition-colors duration-500 ${
                    isEvening ? "text-[#D6C8B4]/70" : "text-[#1C1613]/65"
                  }`}
                >
                  {isEvening
                    ? "05:00 PM – 11:00 PM • Warm Pendant Glow"
                    : "09:00 AM – 04:00 PM • Natural Daylight"}
                </span>

                <div
                  className={`grid grid-cols-2 sm:inline-flex w-full sm:w-auto p-[0.25rem] rounded-[2px] border transition-colors duration-500 ${
                    isEvening
                      ? "border-white/15 bg-[#221B16]"
                      : "border-[#1C1613]/20 bg-[#F2ECE1]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleMoodSwitch("morning")}
                    className={`inline-flex items-center justify-center gap-[0.5rem] px-[0.875rem] sm:px-[1rem] py-[0.55rem] min-h-[2.5rem] text-[0.75rem] font-medium uppercase tracking-wider transition-all duration-300 rounded-[2px] ${
                      !isEvening
                        ? "bg-[#FAF7F2] text-[#1C1613] shadow-sm"
                        : "text-[#D6C8B4]/65 hover:text-[#FAF7F2]"
                    }`}
                  >
                    <Sun className="w-[0.875rem] h-[0.875rem] text-[#9E5A36] shrink-0" />
                    <span>Morning / Day</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMoodSwitch("evening")}
                    className={`inline-flex items-center justify-center gap-[0.5rem] px-[0.875rem] sm:px-[1rem] py-[0.55rem] min-h-[2.5rem] text-[0.75rem] font-medium uppercase tracking-wider transition-all duration-300 rounded-[2px] ${
                      isEvening
                        ? "bg-[#9E5A36] text-[#FAF7F2] shadow-sm"
                        : "text-[#1C1613]/65 hover:text-[#1C1613]"
                    }`}
                  >
                    <Moon className="w-[0.875rem] h-[0.875rem] text-[#DFA978] shrink-0" />
                    <span>Evening / Night</span>
                  </button>
                </div>
              </div>
            </div>

            {/* 3 Practical Perks Cards */}
            <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-[2.25rem]">
              {HIGHLIGHT_PILLARS.map((pillar, index) => {
                const isSelected = pillar.id === selectedPillarId;
                const activePhoto = isEvening
                  ? pillar.eveningImageUrl
                  : pillar.morningImageUrl;

                return (
                  <motion.article
                    key={pillar.id}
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
                        className={`relative w-full aspect-[4/3] overflow-hidden bg-[#120E0B] border transition-colors duration-500 ${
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
                              duration: 0.45,
                              ease: EASE_EDITORIAL,
                            }}
                            className="w-full h-full"
                          >
                            <SafeImage
                              src={activePhoto}
                              alt={`${pillar.title} (${
                                isEvening
                                  ? "Evening Ambience"
                                  : "Morning Daylight"
                              })`}
                              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                            />
                          </motion.div>
                        </AnimatePresence>

                        <span className="absolute top-[0.75rem] left-[0.75rem] bg-[#120E0B]/85 text-[#FAF7F2] font-mono text-[0.6875rem] px-[0.625rem] py-[0.25rem]">
                          {pillar.number}
                        </span>

                        <span
                          className={`absolute bottom-[0.75rem] right-[0.75rem] font-mono text-[0.6875rem] uppercase tracking-wider px-[0.625rem] py-[0.25rem] transition-colors duration-500 ${
                            isEvening
                              ? "bg-[#120E0B]/85 text-[#DFA978] border border-[#DFA978]/30"
                              : "bg-[#FAF7F2]/90 text-[#1C1613]"
                          }`}
                        >
                          {isEvening ? "Night Ambience" : "Daylight"}
                        </span>
                      </div>

                      <h3
                        className={`mt-[1.25rem] font-serif text-[clamp(1.4rem,2.4vw,1.65rem)] font-semibold transition-colors duration-300 ${
                          isEvening
                            ? "text-[#FAF7F2] group-hover:text-[#DFA978]"
                            : "text-[#1C1613] group-hover:text-[#9E5A36]"
                        }`}
                      >
                        {pillar.title}
                      </h3>

                      <p
                        className={`mt-[0.625rem] text-[0.9375rem] leading-relaxed transition-colors duration-500 ${
                          isEvening ? "text-[#EAE1D3]/75" : "text-[#1C1613]/75"
                        }`}
                      >
                        {isEvening
                          ? pillar.eveningAtmosphere
                          : pillar.morningAtmosphere}
                      </p>
                    </div>

                    <div
                      className={`mt-[1.5rem] pt-[1rem] border-t flex items-center justify-between gap-[0.75rem] transition-colors duration-500 ${
                        isEvening ? "border-white/12" : "border-[#1C1613]/12"
                      }`}
                    >
                      <span
                        className={`inline-flex items-center gap-[0.375rem] text-[0.75rem] font-mono transition-colors duration-500 ${
                          isEvening ? "text-[#D6C8B4]/75" : "text-[#1C1613]/70"
                        }`}
                      >
                        <Sparkles
                          className={`w-[0.875rem] h-[0.875rem] shrink-0 ${
                            isEvening ? "text-[#DFA978]" : "text-[#9E5A36]"
                          }`}
                        />
                        <span>{pillar.metaBadge}</span>
                      </span>

                      <span
                        className={`inline-flex items-center justify-center px-[0.875rem] py-[0.5rem] text-[0.6875rem] font-medium uppercase tracking-[0.14em] rounded-[2px] transition-colors duration-300 shrink-0 ${
                          isSelected
                            ? isEvening
                              ? "bg-[#DFA978] text-[#120E0B]"
                              : "bg-[#1C1613] text-[#FAF7F2]"
                            : isEvening
                              ? "bg-white/10 text-[#FAF7F2] group-hover:bg-white/20"
                              : "bg-[#C8A682]/35 text-[#1C1613] group-hover:bg-[#C8A682]/60"
                        }`}
                      >
                        <span>{isSelected ? "Selected" : "View Details"}</span>
                      </span>
                    </div>
                  </motion.article>
                );
              })}
            </div>

            {/* Active Highlight Spotlight Panel (Lifted Title) */}
            <AnimatePresence mode="wait">
              <motion.div
                key={`${activePillar.id}-${lightingMood}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35, ease: EASE_EDITORIAL }}
                className={`w-full mt-[2.75rem] sm:mt-[3rem] p-[1.5rem] sm:p-[2.25rem] border flex flex-col lg:flex-row lg:items-center justify-between gap-[1.5rem] transition-colors duration-500 ${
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
                    {activePillar.title} — {activePillar.subtitle}
                  </h4>
                  <p
                    className={`mt-[0.625rem] text-[0.9375rem] leading-relaxed ${
                      isEvening ? "text-[#EAE1D3]/80" : "text-[#1C1613]/80"
                    }`}
                  >
                    {activePillar.description}
                  </p>
                </div>

                <div className="flex flex-wrap gap-[0.625rem] shrink-0">
                  {activePillar.amenities.map((amenity) => (
                    <span
                      key={amenity}
                      className={`inline-flex items-center gap-[0.375rem] border px-[0.875rem] py-[0.5rem] text-[0.75rem] font-medium transition-colors duration-500 ${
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

        {/* ==================== 3. BROADSHEET MENU EXPLORER (WHITE PRICES & LIFTED TITLE) ==================== */}
        <section
          id="menu"
          className="w-[100vw] py-[4.5rem] sm:py-[6rem] lg:py-[8rem] bg-[#14100D] text-[#F6F1E9] border-t border-white/10"
        >
          <div className="w-[92%] sm:w-[90%] max-w-[72rem] mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-[1.5rem] pb-[2.5rem] border-b border-white/12">
              <div>
                <SplitWords
                  as="h2"
                  text="ManCafe Signature Selection"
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
                      {category}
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
                  const qty = selectedIds[item.id] ?? 0;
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
                      whileHover={{ x: 4 }}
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
                          {item.category} • {item.temperature}
                        </p>

                        <p className="mt-[0.75rem] text-[0.9375rem] text-[#EAE1D3]/75 leading-relaxed">
                          {item.description}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-[1rem] pt-[0.25rem]">
                        <span className="text-[0.75rem] text-[#D6C8B4]/60 italic">
                          Notes: {item.notes.join(" · ")}
                        </span>

                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.03 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleToggleItem(item)}
                          className={`inline-flex items-center justify-center gap-[0.375rem] px-[0.875rem] py-[0.5rem] min-h-[2.375rem] text-[0.75rem] font-medium uppercase tracking-wider rounded-[2px] border transition-colors shrink-0 ${
                            qty > 0
                              ? "bg-[#9E5A36] text-[#FAF7F2] border-[#9E5A36]"
                              : "border-white/20 text-[#FAF7F2] hover:bg-white/10"
                          }`}
                        >
                          <Plus className="w-[0.875rem] h-[0.875rem]" />
                          <span>{qty > 0 ? `Added (${qty})` : "Add"}</span>
                        </motion.button>
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          </div>
        </section>

        {/* ==================== 4. READY TO VISIT BANNER + SOCIALS & GMAIL ==================== */}
        <section className="w-[100vw] bg-[#5D5650] text-[#FAF7F2] py-[3.5rem] sm:py-[4rem] border-y border-white/10">
          <div className="w-[92%] sm:w-[90%] max-w-[72rem] mx-auto flex flex-col lg:flex-row items-start lg:items-center justify-between gap-[1.75rem]">
            <div className="w-full lg:w-auto">
              <SplitWords
                as="h2"
                text="Ready to visit ManCafe in Medan Deli?"
                className="font-serif text-[clamp(1.75rem,4vw,2.25rem)] font-semibold text-[#FAF7F2]"
              />
              <p className="mt-[0.5rem] text-[0.9375rem] text-[#FAF7F2]/85">
                Reserve a work-friendly table or send your order notes ahead via
                WhatsApp.
              </p>

              {/* Instagram, Facebook & Gmail */}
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
              <span>Find Our Location</span>
              <ArrowRight className="w-[1rem] h-[1rem]" />
            </motion.a>
          </div>
        </section>

        {/* ==================== 5. ICON CONTACT STRIP (UNCHANGED) ==================== */}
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
                  Phone &amp; WhatsApp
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
                  Opening Hours
                </span>
                <span className="text-[#FAF7F2]">
                  {MANCAFE_INFO.openingHours}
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
                  Medan Deli Address
                </span>
                <span className="text-[#FAF7F2]">
                  {MANCAFE_INFO.shortAddress}
                </span>
              </div>
            </motion.div>
          </div>
        </section>

        {/* ==================== 6. LOCATION MAP & CUSTOM-TIME WHATSAPP RESERVATION ==================== */}
        <section
          id="visit"
          className="w-[100vw] py-[4.5rem] sm:py-[6rem] lg:py-[8rem] bg-[#120E0B] text-[#F6F1E9]"
        >
          <div className="w-[92%] sm:w-[90%] max-w-[72rem] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-[2rem] sm:gap-[2.5rem] items-stretch">
            {/* Left: Map & Direct Link */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.65, ease: EASE_EDITORIAL }}
              className="w-full lg:col-span-6 bg-[#191410] border border-white/10 p-[1.5rem] sm:p-[2.25rem] flex flex-col justify-between space-y-[1.5rem]"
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
                  Coordinates: {MANCAFE_INFO.coordinates.label} (
                  {MANCAFE_INFO.plusCode})
                </p>
              </div>

              <div className="w-full h-[15rem] sm:h-[16rem] bg-[#120E0B] border border-white/10 overflow-hidden">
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
                  <span>Google Maps</span>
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
                      <span className="text-emerald-300">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-[0.875rem] h-[0.875rem] text-[#DFA978]" />
                      <span>Copy Address</span>
                    </>
                  )}
                </motion.button>
              </div>
            </motion.div>

            {/* Right: Flexible Arrival Time WhatsApp Reservation (White Box) */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.65, delay: 0.12, ease: EASE_EDITORIAL }}
              className="w-full lg:col-span-6 bg-[#FAF7F2] text-[#1C1613] p-[1.5rem] sm:p-[2.25rem] flex flex-col justify-between space-y-[1.25rem]"
            >
              <div className="w-full space-y-[1.125rem]">
                <div>
                  <span className="text-[0.75rem] font-mono uppercase tracking-[0.2em] text-[#9E5A36]">
                    Quick WhatsApp Reservation
                  </span>
                  <SplitWords
                    as="h3"
                    text="Book a Table in Seconds"
                    className="mt-[0.375rem] font-serif text-[clamp(1.6rem,3vw,1.875rem)] font-semibold text-[#1C1613]"
                  />
                </div>

                {/* Step 1: Purpose */}
                <div className="w-full grid grid-cols-3 gap-[0.5rem]">
                  {[
                    { id: "wfc", label: "WFC Table" },
                    { id: "hangout", label: "Hangout" },
                    { id: "preorder", label: "Pre-Order" },
                  ].map((opt) => (
                    <motion.button
                      key={opt.id}
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setIntent(opt.id as VisitIntent)}
                      className={`w-full py-[0.65rem] px-[0.5rem] min-h-[2.625rem] text-[0.6875rem] sm:text-[0.75rem] font-medium uppercase tracking-wider border rounded-[2px] transition-colors ${
                        intent === opt.id
                          ? "bg-[#1C1613] text-[#FAF7F2] border-[#1C1613]"
                          : "bg-[#F2ECE1] text-[#1C1613] border-[#1C1613]/15 hover:bg-[#E7DEC8]"
                      }`}
                    >
                      {opt.label}
                    </motion.button>
                  ))}
                </div>

                {/* Step 2: Party Size */}
                <div>
                  <span className="block text-[0.6875rem] font-mono uppercase tracking-wider text-[#1C1613]/70 mb-[0.45rem]">
                    Party Size
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-[0.45rem]">
                    {GUEST_OPTIONS.map((option) => (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setGuestCount(option)}
                        className={`py-[0.55rem] px-[0.5rem] min-h-[2.45rem] text-[0.75rem] font-medium border rounded-[2px] transition-colors ${
                          guestCount === option
                            ? "bg-[#9E5A36] text-[#FAF7F2] border-[#9E5A36]"
                            : "bg-[#F2ECE1] text-[#1C1613] border-[#1C1613]/15 hover:bg-[#E7DEC8]"
                        }`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Step 3: Flexible Day & Custom Hour/Minute Picker */}
                <div className="space-y-[0.55rem]">
                  <div className="flex items-center justify-between gap-[0.5rem]">
                    <span className="text-[0.6875rem] font-mono uppercase tracking-wider text-[#1C1613]/70">
                      Arrival Day &amp; Time
                    </span>
                    <span className="text-[0.6875rem] font-mono text-[#9E5A36]">
                      Open 09:00 – 23:00 WIB
                    </span>
                  </div>

                  {/* Day Switcher: Today | Tomorrow | Pick Date */}
                  <div className="grid grid-cols-3 gap-[0.45rem]">
                    {[
                      { id: "today", label: "Today" },
                      { id: "tomorrow", label: "Tomorrow" },
                      { id: "custom", label: "Pick Date" },
                    ].map((dayOpt) => (
                      <button
                        key={dayOpt.id}
                        type="button"
                        onClick={() =>
                          setArrivalDayMode(dayOpt.id as ArrivalDayMode)
                        }
                        className={`py-[0.55rem] px-[0.5rem] min-h-[2.45rem] text-[0.75rem] font-medium border rounded-[2px] transition-colors ${
                          arrivalDayMode === dayOpt.id
                            ? "bg-[#1C1613] text-[#FAF7F2] border-[#1C1613]"
                            : "bg-[#F2ECE1] text-[#1C1613] border-[#1C1613]/15 hover:bg-[#E7DEC8]"
                        }`}
                      >
                        {dayOpt.label}
                      </button>
                    ))}
                  </div>

                  {/* Custom Date Input (shown when Pick Date is selected) */}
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

                  {/* Exact Clock Input + 1-Tap Hour Shortcuts */}
                  <div className="w-full flex flex-col sm:flex-row items-stretch sm:items-center gap-[0.5rem]">
                    <div className="relative w-full sm:w-[42%] shrink-0">
                      <Clock className="w-[0.95rem] h-[0.95rem] text-[#9E5A36] absolute left-[0.75rem] top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="time"
                        aria-label="Custom arrival time"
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

                {/* Step 4: Optional Name */}
                <div className="w-full">
                  <label className="block text-[0.6875rem] font-mono uppercase tracking-wider text-[#1C1613]/70 mb-[0.375rem]">
                    Your Name (Optional)
                  </label>
                  <input
                    type="text"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Enter your name..."
                    className="w-full bg-[#F2ECE1] border border-[#1C1613]/20 px-[0.75rem] py-[0.625rem] min-h-[2.75rem] text-[1rem] sm:text-[0.875rem] text-[#1C1613] rounded-[2px] focus:outline-none focus:border-[#9E5A36]"
                  />
                </div>

                {orderItems.length > 0 && (
                  <div className="w-full bg-[#F2ECE1] border border-[#9E5A36]/40 p-[0.875rem] text-[0.75rem]">
                    <div className="flex items-center justify-between gap-[0.5rem] font-medium text-[#1C1613]">
                      <span>
                        Selected Items ({orderItems.length} types • Est. IDR{" "}
                        {totalEstimate.toLocaleString("en-US")})
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedIds({})}
                        className="inline-flex items-center gap-[0.25rem] text-red-700 hover:underline shrink-0"
                      >
                        <Trash2 className="w-[0.75rem] h-[0.75rem]" />
                        <span>Clear</span>
                      </button>
                    </div>
                    <p className="mt-[0.25rem] text-[#1C1613]/75">
                      {orderItems
                        .map((o) => `${o.item.name} (${o.quantity}x)`)
                        .join(", ")}
                    </p>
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
                <span>Send via WhatsApp</span>
              </motion.a>
            </motion.div>
          </div>
        </section>
      </main>

      {/* ==================== FULL-SCREEN ARCHITECTURAL FOOTER ==================== */}
      <footer className="w-[100vw] bg-[#0B0907] text-[#D6C8B4]/75 border-t border-white/10 py-[3.5rem] sm:py-[4rem]">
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
              {MANCAFE_INFO.legalName} — A neighborhood specialty coffee house
              in Medan Deli built for unhurried brews, work sessions, and
              late-night catch-ups.
            </p>
          </div>

          <div className="md:col-span-3 space-y-[0.5rem] text-[0.75rem]">
            <p className="font-mono uppercase tracking-[0.2em] text-[#DFA978]">
              Navigation
            </p>
            <ul className="space-y-[0.625rem] pt-[0.375rem]">
              <li>
                <a
                  href="#home"
                  onClick={(e) => scrollToSection(e, "#home")}
                  className="hover:text-[#FAF7F2] transition-colors"
                >
                  Home
                </a>
              </li>
              <li>
                <a
                  href="#highlights"
                  onClick={(e) => scrollToSection(e, "#highlights")}
                  className="hover:text-[#FAF7F2] transition-colors"
                >
                  Highlights
                </a>
              </li>
              <li>
                <a
                  href="#menu"
                  onClick={(e) => scrollToSection(e, "#menu")}
                  className="hover:text-[#FAF7F2] transition-colors"
                >
                  Menu Selection
                </a>
              </li>
              <li>
                <a
                  href="#visit"
                  onClick={(e) => scrollToSection(e, "#visit")}
                  className="hover:text-[#FAF7F2] transition-colors"
                >
                  Location &amp; Booking
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-[0.5rem] text-[0.75rem]">
            <p className="font-mono uppercase tracking-[0.2em] text-[#DFA978]">
              Visit Us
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
            © {new Date().getFullYear()} {MANCAFE_INFO.legalName}. All rights
            reserved.
          </span>
          <span>Medan Deli, North Sumatra</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
