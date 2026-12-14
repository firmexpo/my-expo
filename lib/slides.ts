export type SlideCopy = {
  lead: string; // first (regular weight) line
  rest: string; // bold lines
  regularWords?: string[]; // words inside `rest` that stay regular weight
  tagline: string;
  src: string;
  alt: string;
  button: boolean;
};

export const slideCopy: SlideCopy[] = [
  { lead: "Where companies", rest: "Digitally expose their innovations", tagline: "Your business, on display.", src: "/svg/hero-1.svg", alt: "Digital exhibition booth", button: true },
  { lead: "Library Of Industries", rest: "We Provide Solution to B2B Global Outreach", tagline: "Hasslefree Interest on you Business", src: "/svg/hero-2.svg", alt: "Library of industries", button: true },
  { lead: "Industrial Events Locator", rest: "Find Upcoming Bus. Events at Nearby or a Global Stage", tagline: "Indexed Events, Quick Search", src: "/svg/hero-3.svg", alt: "Industrial events locator", button: true },
  { lead: "Live Convention & Summit", rest: "Join your Interested Business Convention and Summit streaming live.", regularWords: ["Convention", "Summit"], tagline: "Steaming Brings you Ideas", src: "/svg/hero-4.svg", alt: "Live convention and summit", button: true },
  { lead: "Build Connection with", rest: "We back you Up with our Dealers and Shipping Communities", tagline: "Business is Building Realations", src: "/svg/hero-5.svg", alt: "Build connections", button: true },
  { lead: "Be a Part of Us", rest: "Join Our FirmExpo Community.", tagline: "Mail us at\ncommunity@firmexpo.com", src: "/svg/hero-6.svg", alt: "FirmExpo community", button: false },
];
