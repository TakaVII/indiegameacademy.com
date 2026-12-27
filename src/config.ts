// Site-wide settings. Change dates, prices and links here, not in the pages.
// Every number shown on the site must also be in the IGA proof points (internal notes).

export const site = {
  name: "Indie Game Academy",
  url: "https://indiegameacademy.com",
  tagline: "We turn students into game devs and game devs into indie studio founders.",
  description:
    "Indie Game Academy is a live, online game development school. Take live classes with people who ship games, build and launch a game with a team, and pitch it to publishers at Pitch Night.",
  email: "team@indiegameacademy.com",
  // Google Tag Manager container for indiegameacademy.com. A PUBLIC_GTM_ID repository variable overrides it.
  gtm: "GTM-5HWHDT7",
};

// Upcoming program switch. Keep public false until it is announced; on
// announcement day fill in label, name, tagline, cta and url, then set
// public to true. That adds the nav item, the homepage band, the Foundry
// link and the path step.
export const upcoming = {
  public: false,
  label: "",
  name: "",
  tagline: "",
  cta: "",
  url: "",
};

export const links = {
  discord: "https://discord.gg/9FR7g72bxj",
  newsletter: "https://mailchi.mp/a607b7639271/iga-email-signup",
  // Mailchimp embedded form action (same audience as the signup page). Leave empty to link to the signup page instead.
  newsletterAction: "https://indiegameacademy.us1.list-manage.com/subscribe/post?u=2be4dae947a152d6376f7a23d&id=bb92a78ee9",
  // Level 3 waitlist form. Used while no cohort is open.
  level3Waitlist: "https://docs.google.com/forms/d/e/1FAIpQLSdwaMmcMjXSM_PI-dcP-_cMtGUrUct3XKeDR6qe6yIyNSCRLw/viewform",
  // Level 2 (January 2027 cohort). Stripe payment link for the $99 deposit, and the Jotform registration form.
  // While both are empty, Level 2 buttons go to the consultation call so they never break.
  level2Deposit: "https://buy.stripe.com/6oU14o5Tt9sV65C1bx0gw09",
  level2Register: "https://form.jotform.com/260064398621357",
  // Set to the Eventbrite page of the next Level 1 weekend. Until then Level 1 sends people to the newsletter.
  level1Tickets: "",
  consultation: "https://calendly.com/if-you-willem",
  // Partner inquiry forms (Jotform). Notify team@ + ulirub@gmail.com, autorespond
  // in their own language, redirect to /partners/thanks/ or /es/partners/gracias/.
  partnersFormEn: "https://form.jotform.com/263599007504663",
  partnersFormEs: "https://form.jotform.com/263598140961667",
  readyDevStart: "https://readydevstart.indiegameacademy.com",
  rdsGdd: "https://readydevstart.indiegameacademy.com/blueprints/game-design-doc/",
  youtube: "https://www.youtube.com/channel/UCbdYhWH4Sh71tqeAMNfzlVQ",
  podcast: "https://www.spreaker.com/podcast/indie-game-guildhall--5279646",
  linkedin: "https://www.linkedin.com/company/indie-game-academy",
  instagram: "https://instagram.com/indiegameacademy",
  tiktok: "https://www.tiktok.com/@indiegameacademy",
  x: "https://x.com/iga_academy",
  facebook: "https://www.facebook.com/Indie-Game-Academy-105182715249167",
  steamFoundry: "https://store.steampowered.com/publisher/indiegamefoundry",
  courseReport: "https://www.coursereport.com/schools/indie-game-academy",
  privacy: "https://www.iubenda.com/privacy-policy/43496026/full-legal",
  pressKitPdf: "https://drive.google.com/file/d/14uBHyluwvVk9LMbLWrgBX3oZigb2a-_N/view?usp=sharing",
};

// Next dates. Leave `next` empty to show "Join the waitlist" instead of a date.
export const programs = {
  level1: {
    name: "Level 1: Embark",
    short: "Level 1",
    price: "Price with next date",
    length: "One weekend",
    next: "", // e.g. "Saturday, December 6, 2026"
    cta: links.level1Tickets ? { label: "Get your ticket", href: links.level1Tickets } : { label: "Get notified", href: links.newsletter },
  },
  level2: {
    name: "Level 2: Explore",
    short: "Level 2",
    price: "$599",
    // Holiday price, shown until the end of saleEnds (EST). After that date the pages show the base price.
    salePrice: "$449",
    saleLabel: "Christmas Discount",
    saleEnds: "2026-12-31",
    saleEndsText: "December 31",
    deposit: "$99",
    scholarshipPrice: "$299",
    length: "4 weeks",
    schedule: "Tuesdays and Thursdays, 6:30–8:30pm EST",
    project: "a 3D platformer in Unreal Engine",
    next: "Starts Tuesday, January 19, 2027",
    nextShort: "Jan 19",
    cta: links.level2Deposit
      ? { label: "Reserve your seat - $99", href: links.level2Deposit }
      : links.level2Register
        ? { label: "Reserve your seat - $99", href: links.level2Register }
        : { label: "Book a chat to join", href: links.consultation },
  },
  level3: {
    name: "Level 3: Publish",
    short: "Level 3",
    price: "$1,199",
    scholarshipPrice: "$399",
    length: "8 weeks",
    schedule: "Tuesdays and Thursdays, 6:30-8:30 PM EST",
    next: "", // e.g. "Cohort 10 starts Tuesday, March 2, 2027"
    earlyBird: "", // e.g. "Early bird ($200 off) closes Friday, January 15"
    // No open cohort: waitlist form, not an application. When `next` is set, point this at the application form.
    cta: { label: "Join the waitlist", href: links.level3Waitlist },
  },
};

// Site-wide promo bar above the header. Hidden automatically after endsOn (end of day, EST). Set to null for none.
export const promo: { id: string; text: string; cta: string; href: string; endsOn: string } | null = {
  id: "l2-jan-2027",
  text: "Level 2 starts January 19: build a 3D platformer in Unreal. Christmas Discount $449 until December 31.",
  cta: "See Level 2",
  href: "/programs/level-2/",
  // The $449 price ends Dec 31, so the bar turns itself off then (build check + client script in PromoBar).
  endsOn: "2026-12-31",
};

// Homepage hero campaign module (announcement pill + primary CTA). Swap or null this
// when the campaign changes; after endsOn the hero falls back to the institutional
// Level 3 / Level 1 CTAs on its own, no edit needed in January.
export const campaign: {
  pill: string; href: string; cta: string; note: string; endsOn: string;
} | null = {
  pill: "Level 2 starts Jan 19 · Christmas Discount $449 until Dec 31",
  href: "/programs/level-2/",
  cta: "Reserve your seat in Level 2",
  note: "Level 2: Explore · 4 weeks live, Tue + Thu 6:30–8:30pm EST · $449 until Dec 31, hold your spot with $99.",
  endsOn: "2026-12-31",
};

// Public proof points (sources in the internal IGA notes).
export const stats = [
  { value: "4.97/5", label: "average rating on Course Report" },
  { value: "1,000+", label: "core-program graduates" },
  { value: "96%", label: "Level 3 launch rate: 48 of 50 games launched" },
];

export const nav = [
  {
    label: "Programs",
    href: "/programs/",
    children: [
      { label: "Level 1: Embark", href: "/programs/level-1/" },
      { label: "Level 2: Explore", href: "/programs/level-2/" },
      { label: "Level 3: Publish", href: "/programs/level-3/" },
      { label: "All programs", href: "/programs/" },
    ],
  },
  { label: "Student games", href: "/games/" },
  { label: "Foundry", href: "/foundry/" },
  { label: "Events", href: "/events/" },
  {
    label: "Learn",
    href: "/learn/",
    children: [
      { label: "Free resources", href: "/learn/" },
      { label: "Blog", href: "/blog/" },
      { label: "Free class", href: "/free-class/" },
      { label: "Ready Dev Start wiki", href: links.readyDevStart, external: true },
      { label: "YouTube", href: links.youtube, external: true },
    ],
  },
  {
    label: "About",
    href: "/about/",
    children: [
      { label: "About IGA", href: "/about/" },
      { label: "Our values", href: "/about/#values" },
      { label: "FAQ", href: "/faq/" },
      { label: "Press kit", href: "/press/" },
      { label: "Work with us", href: "/partners/" },
      { label: "Trabaja con nosotros", href: "/es/partners/" },
    ],
  },
];
