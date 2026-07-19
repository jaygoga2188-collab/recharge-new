export type OperatorId = "jio" | "airtel" | "vi" | "bsnl";

export type PlanBenefit = {
  id: string;
  title: string;
  description: string;
  logo: string;
};

export type RechargePlan = {
  id: string;
  operator: OperatorId;
  price: number;
  originalPrice: number;
  validity: string;
  data?: string;
  headlineData?: string;
  calls?: string;
  sms?: string;
  benefits?: string[];
  badge?: string;
  secondaryBadge?: string;
  popular?: boolean;
  liveOffer?: boolean;
  logo: string;
  benefitDetails: PlanBenefit[];
  serviceLogos: string[];
};

const benefitCatalog: Record<string, PlanBenefit> = {
  unlimited5g: {
    id: "unlimited5g",
    title: "Unlimited 4G + 5G Data",
    description: "Unlimited 4G + 5G data for all supported handsets without any daily data limits",
    logo: "/assets/logos/5g.svg",
  },
  adobe: {
    id: "adobe",
    title: "Adobe Express Premium",
    description: "12 months free benefit worth ~₹4k",
    logo: "/assets/logos/adobe-express.svg",
  },
  hotstar: {
    id: "hotstar",
    title: "Free JioHotstar Mobile",
    description: "Enjoy Live T20 Cricket, sports, movies, TV shows and Hollywood content access",
    logo: "/assets/logos/jiohotstar.svg",
  },
  gemini: {
    id: "gemini",
    title: "Free Gemini Pro Plan of Google",
    description: "Get 5000 GB storage, Nano Banana, Gemini Live and more",
    logo: "/assets/logos/gemini.svg",
  },
  apollo: {
    id: "apollo",
    title: "Apollo 24|7 Circle",
    description: "3 months at no extra cost",
    logo: "/assets/logos/apollo-247.svg",
  },
  hellotunes: {
    id: "hellotunes",
    title: "Free Hellotunes for You",
    description: "Set any one tune every 30 days for free",
    logo: "/assets/logos/hellotunes.svg",
  },
  spamShield: {
    id: "spamShield",
    title: "India's 1st Spam Fighting Network",
    description: "Get LIVE alerts as network warning",
    logo: "/assets/logos/spam-shield.svg",
  },
};

const services = {
  tv: "/assets/logos/jiotv.svg",
  cinema: "/assets/logos/jiocinema.svg",
  saavn: "/assets/logos/jiosaavn.svg",
  cloud: "/assets/logos/jiocloud.svg",
  netflix: "/assets/logos/netflix.svg",
  prime: "/assets/logos/prime-video.svg",
};

function makePlan(
  plan: Omit<RechargePlan, "operator" | "calls" | "sms" | "benefits" | "logo" | "benefitDetails"> & { benefitIds: string[] },
): RechargePlan {
  const { benefitIds, ...planFields } = plan;
  const benefitDetails = benefitIds.map((id) => benefitCatalog[id]);
  return {
    ...planFields,
    operator: "vi",
    calls: "Unlimited",
    sms: "100/day",
    benefits: benefitDetails.map((benefit) => benefit.title),
    logo: benefitDetails[0].logo,
    benefitDetails,
  };
}

// Original order verified against the reference video (00:25–00:43).
export const plans: RechargePlan[] = [
  makePlan({
    id: "vi-249-84",
    price: 249,
    originalPrice: 999,
    validity: "84 days",
    data: "3 GB/day",
    badge: "EXCLUSIVE",
    benefitIds: ["unlimited5g", "adobe", "hotstar", "gemini"],
    serviceLogos: [services.tv, services.cinema, services.saavn, services.cloud],
  }),
  makePlan({
    id: "vi-399-365",
    price: 399,
    originalPrice: 2499,
    validity: "12 Month",
    data: "2 GB/day",
    badge: "EXCLUSIVE",
    benefitIds: ["unlimited5g", "adobe", "hotstar", "gemini", "apollo"],
    serviceLogos: [services.tv, services.cinema, services.saavn, services.cloud, services.netflix, services.prime],
  }),
  makePlan({
    id: "vi-269-90",
    price: 269,
    originalPrice: 666,
    validity: "90 days",
    data: "3 GB/day",
    badge: "EXCLUSIVE",
    secondaryBadge: "MOST POPULAR",
    popular: true,
    benefitIds: ["hotstar", "gemini", "hellotunes", "spamShield"],
    serviceLogos: [services.tv, services.cinema, services.saavn, services.cloud],
  }),
  makePlan({
    id: "vi-299-90",
    price: 299,
    originalPrice: 899,
    validity: "90 days",
    data: "2.5 GB/day",
    badge: "EXCLUSIVE",
    benefitIds: ["hotstar", "gemini", "hellotunes"],
    serviceLogos: [services.tv, services.cinema, services.saavn],
  }),
  makePlan({
    id: "vi-379-250",
    price: 379,
    originalPrice: 1300,
    validity: "250 days",
    data: "3 GB/day",
    badge: "EXCLUSIVE",
    secondaryBadge: "MOST POPULAR",
    popular: true,
    benefitIds: ["hotstar", "hellotunes", "gemini", "unlimited5g", "adobe", "spamShield"],
    serviceLogos: [services.tv, services.cinema, services.saavn, services.cloud, services.prime],
  }),
  makePlan({
    id: "vi-499-365",
    price: 499,
    originalPrice: 1499,
    validity: "365 days",
    data: "3 GB/day",
    badge: "EXCLUSIVE",
    secondaryBadge: "BEST VALUE",
    benefitIds: ["unlimited5g", "adobe", "hellotunes", "hotstar", "gemini"],
    serviceLogos: [services.tv, services.cinema, services.saavn, services.cloud, services.netflix, services.prime],
  }),
  makePlan({
    id: "vi-199-56",
    price: 199,
    originalPrice: 749,
    validity: "56 days",
    data: "2.5 GB/day",
    headlineData: "3 GB/day",
    badge: "EXCLUSIVE",
    secondaryBadge: "BEST VALUE",
    liveOffer: true,
    benefitIds: ["unlimited5g", "hotstar", "gemini"],
    serviceLogos: [services.tv, services.cinema],
  }),
];

export const operatorLabels: Record<OperatorId, string> = {
  jio: "Jio",
  airtel: "Airtel",
  vi: "Vi",
  bsnl: "Bsnl",
};

export function getPlan(planId: string) {
  return plans.find((plan) => plan.id === planId);
}

export function formatPhone(phone: string) {
  const digits = phone.replace(/\D/g, "").slice(-10);
  return digits.length === 10 ? `${digits.slice(0, 5)} ${digits.slice(5)}` : digits;
}
