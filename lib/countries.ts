const COUNTRY_NAMES: Record<string, string> = {
  "AD": "Andorra", "AE": "United Arab Emirates", "AF": "Afghanistan", "AG": "Antigua & Barbuda", "AI": "Anguilla", "AL": "Albania",
  "AM": "Armenia", "AO": "Angola", "AQ": "Antarctica", "AR": "Argentina", "AS": "American Samoa", "AT": "Austria",
  "AU": "Australia", "AW": "Aruba", "AX": "Åland Islands", "AZ": "Azerbaijan", "BA": "Bosnia & Herzegovina", "BB": "Barbados",
  "BD": "Bangladesh", "BE": "Belgium", "BF": "Burkina Faso", "BG": "Bulgaria", "BH": "Bahrain", "BI": "Burundi",
  "BJ": "Benin", "BL": "St. Barthélemy", "BM": "Bermuda", "BN": "Brunei", "BO": "Bolivia", "BQ": "Caribbean Netherlands",
  "BR": "Brazil", "BS": "Bahamas", "BT": "Bhutan", "BV": "Bouvet Island", "BW": "Botswana", "BY": "Belarus",
  "BZ": "Belize", "CA": "Canada", "CC": "Cocos (Keeling) Islands", "CD": "Congo - Kinshasa", "CF": "Central African Republic", "CG": "Congo - Brazzaville",
  "CH": "Switzerland", "CI": "Côte d’Ivoire", "CK": "Cook Islands", "CL": "Chile", "CM": "Cameroon", "CN": "China",
  "CO": "Colombia", "CR": "Costa Rica", "CU": "Cuba", "CV": "Cape Verde", "CW": "Curaçao", "CX": "Christmas Island",
  "CY": "Cyprus", "CZ": "Czechia", "DE": "Germany", "DJ": "Djibouti", "DK": "Denmark", "DM": "Dominica",
  "DO": "Dominican Republic", "DZ": "Algeria", "EC": "Ecuador", "EE": "Estonia", "EG": "Egypt", "EH": "Western Sahara",
  "ER": "Eritrea", "ES": "Spain", "ET": "Ethiopia", "FI": "Finland", "FJ": "Fiji", "FK": "Falkland Islands",
  "FM": "Micronesia", "FO": "Faroe Islands", "FR": "France", "GA": "Gabon", "GB": "United Kingdom", "GD": "Grenada",
  "GE": "Georgia", "GF": "French Guiana", "GG": "Guernsey", "GH": "Ghana", "GI": "Gibraltar", "GL": "Greenland",
  "GM": "Gambia", "GN": "Guinea", "GP": "Guadeloupe", "GQ": "Equatorial Guinea", "GR": "Greece", "GS": "South Georgia & South Sandwich Islands",
  "GT": "Guatemala", "GU": "Guam", "GW": "Guinea-Bissau", "GY": "Guyana", "HK": "Hong Kong SAR China", "HM": "Heard & McDonald Islands",
  "HN": "Honduras", "HR": "Croatia", "HT": "Haiti", "HU": "Hungary", "ID": "Indonesia", "IE": "Ireland",
  "IL": "Israel", "IM": "Isle of Man", "IN": "India", "IO": "British Indian Ocean Territory", "IQ": "Iraq", "IR": "Iran",
  "IS": "Iceland", "IT": "Italy", "JE": "Jersey", "JM": "Jamaica", "JO": "Jordan", "JP": "Japan",
  "KE": "Kenya", "KG": "Kyrgyzstan", "KH": "Cambodia", "KI": "Kiribati", "KM": "Comoros", "KN": "St. Kitts & Nevis",
  "KP": "North Korea", "KR": "South Korea", "KW": "Kuwait", "KY": "Cayman Islands", "KZ": "Kazakhstan", "LA": "Laos",
  "LB": "Lebanon", "LC": "St. Lucia", "LI": "Liechtenstein", "LK": "Sri Lanka", "LR": "Liberia", "LS": "Lesotho",
  "LT": "Lithuania", "LU": "Luxembourg", "LV": "Latvia", "LY": "Libya", "MA": "Morocco", "MC": "Monaco",
  "MD": "Moldova", "ME": "Montenegro", "MF": "St. Martin", "MG": "Madagascar", "MH": "Marshall Islands", "MK": "North Macedonia",
  "ML": "Mali", "MM": "Myanmar (Burma)", "MN": "Mongolia", "MO": "Macao SAR China", "MP": "Northern Mariana Islands", "MQ": "Martinique",
  "MR": "Mauritania", "MS": "Montserrat", "MT": "Malta", "MU": "Mauritius", "MV": "Maldives", "MW": "Malawi",
  "MX": "Mexico", "MY": "Malaysia", "MZ": "Mozambique", "NA": "Namibia", "NC": "New Caledonia", "NE": "Niger",
  "NF": "Norfolk Island", "NG": "Nigeria", "NI": "Nicaragua", "NL": "Netherlands", "NO": "Norway", "NP": "Nepal",
  "NR": "Nauru", "NU": "Niue", "NZ": "New Zealand", "OM": "Oman", "PA": "Panama", "PE": "Peru",
  "PF": "French Polynesia", "PG": "Papua New Guinea", "PH": "Philippines", "PK": "Pakistan", "PL": "Poland", "PM": "St. Pierre & Miquelon",
  "PN": "Pitcairn Islands", "PR": "Puerto Rico", "PS": "Palestinian Territories", "PT": "Portugal", "PW": "Palau", "PY": "Paraguay",
  "QA": "Qatar", "RE": "Réunion", "RO": "Romania", "RS": "Serbia", "RU": "Russia", "RW": "Rwanda",
  "SA": "Saudi Arabia", "SB": "Solomon Islands", "SC": "Seychelles", "SD": "Sudan", "SE": "Sweden", "SG": "Singapore",
  "SH": "St. Helena", "SI": "Slovenia", "SJ": "Svalbard & Jan Mayen", "SK": "Slovakia", "SL": "Sierra Leone", "SM": "San Marino",
  "SN": "Senegal", "SO": "Somalia", "SR": "Suriname", "SS": "South Sudan", "ST": "São Tomé & Príncipe", "SV": "El Salvador",
  "SX": "Sint Maarten", "SY": "Syria", "SZ": "Eswatini", "TC": "Turks & Caicos Islands", "TD": "Chad", "TF": "French Southern Territories",
  "TG": "Togo", "TH": "Thailand", "TJ": "Tajikistan", "TK": "Tokelau", "TL": "Timor-Leste", "TM": "Turkmenistan",
  "TN": "Tunisia", "TO": "Tonga", "TR": "Türkiye", "TT": "Trinidad & Tobago", "TV": "Tuvalu", "TW": "Taiwan",
  "TZ": "Tanzania", "UA": "Ukraine", "UG": "Uganda", "UM": "U.S. Outlying Islands", "US": "United States", "UY": "Uruguay",
  "UZ": "Uzbekistan", "VA": "Vatican City", "VC": "St. Vincent & Grenadines", "VE": "Venezuela", "VG": "British Virgin Islands", "VI": "U.S. Virgin Islands",
  "VN": "Vietnam", "VU": "Vanuatu", "WF": "Wallis & Futuna", "WS": "Samoa", "XK": "Kosovo", "YE": "Yemen",
  "YT": "Mayotte", "ZA": "South Africa", "ZM": "Zambia", "ZW": "Zimbabwe",
};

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

  for (const [code, name] of Object.entries(COUNTRY_NAMES)) {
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

export function listCountries(): CountryInfo[] {
  const { codeToName } = getCountryLookup();
  return Array.from(codeToName, ([code, name]) => ({ code, name })).sort(
    (a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0)
  );
}

export function resolveCountryDisplayName(code: string): string {
  const { codeToName } = getCountryLookup();
  return codeToName.get(code.trim().toUpperCase()) ?? code;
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
