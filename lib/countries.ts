const COUNTRY_CODES = `
AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ
BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ
CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ
DE DJ DK DM DO DZ
EC EE EG EH ER ES ET
FI FJ FK FM FO FR
GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY
HK HM HN HR HT HU
ID IE IL IM IN IO IQ IR IS IT
JE JM JO JP
KE KG KH KI KM KN KP KR KW KY KZ
LA LB LC LI LK LR LS LT LU LV LY
MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ
NA NC NE NF NG NI NL NO NP NR NU NZ
OM
PA PE PF PG PH PK PL PM PN PR PS PT PW PY
QA
RE RO RS RU RW
SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ
TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ
UA UG UM US UY UZ
VA VC VE VG VI VN VU
WF WS
YE YT
ZA ZM ZW
XK
`
  .trim()
  .split(/\s+/);

const COUNTRY_ALIASES: Record<string, string> = {
  america: "US",
  "united states of america": "US",
  usa: "US",
  us: "US",
  "u.s.": "US",
  britain: "GB",
  "great britain": "GB",
  uk: "GB",
  "u.k.": "GB",
  england: "GB",
  scotland: "GB",
  wales: "GB",
  "northern ireland": "GB",
  uae: "AE",
  "u.a.e.": "AE",
  emirates: "AE",
  "south korea": "KR",
  "republic of korea": "KR",
  "north korea": "KP",
  russia: "RU",
  vietnam: "VN",
  "viet nam": "VN",
  "czech republic": "CZ",
  czechia: "CZ",
  "ivory coast": "CI",
  "cote d'ivoire": "CI",
  holland: "NL",
  "the netherlands": "NL",
  turkey: "TR",
  türkiye: "TR",
  vatican: "VA",
  "vatican city": "VA",
  "hong kong": "HK",
  macau: "MO",
  macao: "MO",
  palestine: "PS",
  taiwan: "TW",
  "democratic republic of the congo": "CD",
  "dr congo": "CD",
  drc: "CD",
  "republic of the congo": "CG",
  swaziland: "SZ",
  "cape verde": "CV",
  "east timor": "TL",
  burma: "MM",
  laos: "LA",
  syria: "SY",
  moldova: "MD",
  tanzania: "TZ",
  bolivia: "BO",
  venezuela: "VE",
  iran: "IR",
  macedonia: "MK",
  "north macedonia": "MK",
};

const COUNTRY_HEADERS = [
  "x-vercel-ip-country",
  "cf-ipcountry",
  "cloudfront-viewer-country",
  "fastly-geo-country",
  "x-country-code",
  "x-geo-country",
  "x-appengine-country",
];

const LANGUAGE_HEADERS = ["accept-language", "x-accept-language"];

export type CountryInfo = {
  code: string;
  name: string;
};

export type CountryHeaderReader = {
  get(name: string): string | null;
};

type CountryLookup = {
  codeToName: Map<string, string>;
  nameToCode: Map<string, string>;
};

let lookup: CountryLookup | null = null;

function normalizeCountryName(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’`]/g, "'")
    .replace(/\./g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function getCountryLookup(): CountryLookup {
  if (lookup) return lookup;

  const codeToName = new Map<string, string>();
  const nameToCode = new Map<string, string>();
  const displayNames = new Intl.DisplayNames(["en"], { type: "region" });

  for (const code of COUNTRY_CODES) {
    let name = "";
    try {
      name = displayNames.of(code) ?? "";
    } catch {
      name = "";
    }
    if (!name || name === code) continue;
    codeToName.set(code, name);
    nameToCode.set(normalizeCountryName(name), code);
  }

  for (const [alias, code] of Object.entries(COUNTRY_ALIASES)) {
    if (!codeToName.has(code)) continue;
    nameToCode.set(normalizeCountryName(alias), code);
  }

  lookup = { codeToName, nameToCode };
  return lookup;
}

export function resolveCountry(
  value: string | null | undefined
): CountryInfo | null {
  const raw = value?.trim();
  if (!raw) return null;

  const { codeToName, nameToCode } = getCountryLookup();
  const upper = raw.toUpperCase();
  if (/^[A-Z]{2}$/.test(upper)) {
    const name = codeToName.get(upper);
    if (name) return { code: upper, name };
  }

  const code = nameToCode.get(normalizeCountryName(raw));
  if (!code) return null;
  return { code, name: codeToName.get(code) ?? raw };
}

export function detectCountryFromHeaders(
  requestHeaders: CountryHeaderReader
): CountryInfo | null {
  for (const name of COUNTRY_HEADERS) {
    const value = requestHeaders.get(name);
    if (!value) continue;
    const country = resolveCountry(value);
    if (country) return country;
  }

  for (const name of LANGUAGE_HEADERS) {
    const value = requestHeaders.get(name);
    if (!value) continue;

    for (const entry of value.split(",")) {
      const tag = entry.split(";")[0]?.trim();
      if (!tag) continue;
      const parts = tag.split("-").filter(Boolean);
      if (parts.length < 2) continue;

      const region = parts
        .slice(1)
        .find((part) => /^([A-Za-z]{2}|\d{3})$/.test(part));
      if (!region || !/^[A-Za-z]{2}$/.test(region)) continue;

      const country = resolveCountry(region);
      if (country) return country;
    }
  }

  return null;
}
