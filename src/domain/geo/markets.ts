import type { CurrencyCode } from "@/domain/currency/currencies";
import { type AppLocale, isLocale } from "@/domain/geo/locales";

export type LocalizedName = Record<AppLocale, string>;

export type CityRecord = {
  slug: string;
  premium: boolean;
  names: LocalizedName;
};

export type CountryRecord = {
  code: string;
  currency: CurrencyCode;
  /** City slug selected when the user picks this country. */
  capital: string;
  names: LocalizedName;
  cities: readonly CityRecord[];
};

export type Market = {
  country: string;
  countryNames: LocalizedName;
  currency: CurrencyCode;
  city: string;
  cityNames: LocalizedName;
  premium: boolean;
};

const city = (
  slug: string,
  premium: boolean,
  en: string,
  es: string,
  ar: string,
  fr: string,
  pt: string,
): CityRecord => ({
  slug,
  premium,
  names: { en, es, ar, fr, pt },
});

export const COUNTRIES: readonly CountryRecord[] = [
  {
    code: "ae",
    currency: "AED",
    capital: "abu-dhabi",
    names: {
      en: "United Arab Emirates",
      es: "Emiratos Árabes Unidos",
      ar: "الإمارات العربية المتحدة",
      fr: "Émirats arabes unis",
      pt: "Emirados Árabes Unidos",
    },
    cities: [
      city("dubai", true, "Dubai", "Dubái", "دبي", "Dubaï", "Dubai"),
      city("abu-dhabi", true, "Abu Dhabi", "Abu Dabi", "أبوظبي", "Abou Dabi", "Abu Dhabi"),
      city("sharjah", false, "Sharjah", "Sharjah", "الشارقة", "Charjah", "Sharjah"),
      city("ajman", false, "Ajman", "Ajmán", "عجمان", "Ajman", "Ajman"),
      city(
        "ras-al-khaimah",
        false,
        "Ras Al Khaimah",
        "Ras al Jaima",
        "رأس الخيمة",
        "Ras el Khaïmah",
        "Ras Al Khaimah",
      ),
    ],
  },
  {
    code: "sa",
    currency: "SAR",
    capital: "riyadh",
    names: {
      en: "Saudi Arabia",
      es: "Arabia Saudí",
      ar: "المملكة العربية السعودية",
      fr: "Arabie saoudite",
      pt: "Arábia Saudita",
    },
    cities: [
      city("riyadh", false, "Riyadh", "Riad", "الرياض", "Riyad", "Riade"),
      city("jeddah", false, "Jeddah", "Yeda", "جدة", "Djeddah", "Jeddah"),
      city("dammam", false, "Dammam", "Dammam", "الدمام", "Dammam", "Dammam"),
    ],
  },
  {
    code: "ma",
    currency: "MAD",
    capital: "rabat",
    names: {
      en: "Morocco",
      es: "Marruecos",
      ar: "المغرب",
      fr: "Maroc",
      pt: "Marrocos",
    },
    cities: [
      city("agadir", false, "Agadir", "Agadir", "أغادير", "Agadir", "Agadir"),
      city("casablanca", false, "Casablanca", "Casablanca", "الدار البيضاء", "Casablanca", "Casablanca"),
      city("fes", false, "Fes", "Fez", "فاس", "Fès", "Fez"),
      city("marrakech", false, "Marrakech", "Marrakech", "مراكش", "Marrakech", "Marraquexe"),
      city("nador", false, "Nador", "Nador", "الناظور", "Nador", "Nador"),
      city("oujda", false, "Oujda", "Uxda", "وجدة", "Oujda", "Oujda"),
      city("rabat", false, "Rabat", "Rabat", "الرباط", "Rabat", "Rabat"),
      city("tangier", false, "Tangier", "Tánger", "طنجة", "Tanger", "Tânger"),
    ],
  },
  {
    code: "es",
    currency: "EUR",
    capital: "madrid",
    names: {
      en: "Spain",
      es: "España",
      ar: "إسبانيا",
      fr: "Espagne",
      pt: "Espanha",
    },
    cities: [
      city("madrid", false, "Madrid", "Madrid", "مدريد", "Madrid", "Madrid"),
      city("barcelona", true, "Barcelona", "Barcelona", "برشلونة", "Barcelone", "Barcelona"),
      city("malaga", false, "Malaga", "Málaga", "مالقة", "Malaga", "Málaga"),
    ],
  },
  {
    code: "fr",
    currency: "EUR",
    capital: "paris",
    names: {
      en: "France",
      es: "Francia",
      ar: "فرنسا",
      fr: "France",
      pt: "França",
    },
    cities: [
      city("paris", true, "Paris", "París", "باريس", "Paris", "Paris"),
      city("nice", true, "Nice", "Niza", "نيس", "Nice", "Nice"),
      city("lyon", false, "Lyon", "Lyon", "ليون", "Lyon", "Lião"),
    ],
  },
  {
    code: "pt",
    currency: "EUR",
    capital: "lisbon",
    names: {
      en: "Portugal",
      es: "Portugal",
      ar: "البرتغال",
      fr: "Portugal",
      pt: "Portugal",
    },
    cities: [
      city("lisbon", false, "Lisbon", "Lisboa", "لشبونة", "Lisbonne", "Lisboa"),
      city("porto", false, "Porto", "Oporto", "بورتو", "Porto", "Porto"),
    ],
  },
  {
    code: "gb",
    currency: "GBP",
    capital: "london",
    names: {
      en: "United Kingdom",
      es: "Reino Unido",
      ar: "المملكة المتحدة",
      fr: "Royaume-Uni",
      pt: "Reino Unido",
    },
    cities: [
      city("london", true, "London", "Londres", "لندن", "Londres", "Londres"),
      city("manchester", false, "Manchester", "Mánchester", "مانشستر", "Manchester", "Manchester"),
    ],
  },
  {
    code: "us",
    currency: "USD",
    capital: "miami",
    names: {
      en: "United States",
      es: "Estados Unidos",
      ar: "الولايات المتحدة",
      fr: "États-Unis",
      pt: "Estados Unidos",
    },
    cities: [
      city("atlanta", true, "Atlanta", "Atlanta", "أتلانتا", "Atlanta", "Atlanta"),
      city("chicago", false, "Chicago", "Chicago", "شيكاغو", "Chicago", "Chicago"),
      city("dallas", false, "Dallas", "Dallas", "دالاس", "Dallas", "Dallas"),
      city("houston", false, "Houston", "Houston", "هيوستن", "Houston", "Houston"),
      city("los-angeles", true, "Los Angeles", "Los Ángeles", "لوس أنجلوس", "Los Angeles", "Los Angeles"),
      city("miami", true, "Miami", "Miami", "ميامي", "Miami", "Miami"),
      city("new-york", true, "New York", "Nueva York", "نيويورك", "New York", "Nova York"),
      city("san-francisco", false, "San Francisco", "San Francisco", "سان فرانسيسكو", "San Francisco", "São Francisco"),
    ],
  },
];

export function localize(names: LocalizedName, locale: string): string {
  return isLocale(locale) ? names[locale] : names.en;
}

export function getCountry(code: string): CountryRecord | undefined {
  return COUNTRIES.find((country) => country.code === code.toLowerCase());
}

export function primaryMarket(countryCode: string): Market | undefined {
  const country = getCountry(countryCode);
  return country ? getMarket(country.code, country.capital) : undefined;
}

export function getMarket(countryCode: string, citySlug: string): Market | undefined {
  const country = getCountry(countryCode);
  const city = country?.cities.find((item) => item.slug === citySlug.toLowerCase());

  if (!country || !city) {
    return undefined;
  }

  return {
    country: country.code,
    countryNames: country.names,
    currency: country.currency,
    city: city.slug,
    cityNames: city.names,
    premium: city.premium,
  };
}

export function listMarkets(): Market[] {
  return COUNTRIES.flatMap((country) =>
    country.cities.map((cityRecord) => ({
      country: country.code,
      countryNames: country.names,
      currency: country.currency,
      city: cityRecord.slug,
      cityNames: cityRecord.names,
      premium: cityRecord.premium,
    })),
  );
}
