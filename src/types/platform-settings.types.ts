export type FeatureKey =
  | 'catalogue'
  | 'advertising'
  | 'subscriptions'
  | 'wallet'
  | 'birthdays'
  | 'network'
  | 'content'
  | 'rankings'
  | 'referrals'
  | 'messages'
  | 'opportunities';

export interface FeatureFlag {
  key: FeatureKey;
  label: string;
  description: string;
  group: string;
  path: string | null;
  enabled: boolean;
  /** Whether an active subscription plan also controls this feature. */
  plan_gated: boolean;
}

/**
 * Why a feature the member cannot use is unavailable.
 *
 * `disabled` — an administrator switched it off platform-wide.
 * `plan` — the member has no plan, or their plan does not include it.
 */
export type FeatureUnavailableReason = 'plan' | 'disabled';

/** Display metadata for one plan-gated feature key. */
export interface FeatureCatalogueEntry {
  key: FeatureKey;
  label: string;
  description: string;
  group: string;
  path: string | null;
  /** Whether the feature is gated behind a subscription plan. */
  plan_gated: boolean;
}

/** The member's active plan entitlement, as returned by `/v1/features`. */
export interface MemberPlanEntitlement {
  has_active_subscription: boolean;
  id: number | null;
  name: string | null;
  slug: string | null;
  price: number | null;
  start_date: string | null;
  end_date: string | null;
  days_remaining: number | null;
  payment_status: string | null;
  auto_renew: boolean | null;
  /** Plan-gated feature keys the plan includes, in registry order. */
  features: FeatureKey[];
}

export interface BirthdayEligibilityRule {
  /** Physical gift threshold, in paid subscription months. */
  min_subscription_months: number;
  /** Whether Titans below the threshold are included as shoutout-only. */
  titan_shoutout_enabled: boolean;
}

export interface BirthdayNotificationSettings {
  /** Send a reminder ahead of the birthday. */
  reminders_enabled: boolean;
  /** How many days before the birthday the reminder goes out (1-30). */
  reminder_days_before: number;
  /**
   * The full advance-reminder schedule, in days before the birthday. The
   * backend defaults to 7 / 3 / 1 plus day-of and folds in `reminder_days_before`
   * as well, so the two never drift apart.
   */
  reminder_days_before_list?: number[];
  /** Send a wish on the birthday itself. */
  wishes_enabled: boolean;
  /** Tell every member about the day's celebrants, not only the celebrant. */
  community_enabled: boolean;
  /** Email channel for birthday messages. */
  email_enabled: boolean;
  /** Device push channel for birthday messages. */
  push_enabled: boolean;
  /** Send administrators a daily digest when something needs attention. */
  admin_digest_enabled: boolean;
  /** Send the separate monthly calendar reminder on the 25th. */
  monthly_reminder_enabled: boolean;
  /** Hour of the day (0-23, server time) at which messages go out. */
  send_hour: number;
}

/**
 * Public support and social details.
 *
 * These are administrator-managed and read by the footer, the support and
 * about pages and the error screens, so they are deliberately public. Every
 * field is a string: the backend resolves blanks and the WhatsApp fallback
 * before returning them, so the client never has to guess.
 */
export interface SiteContact {
  support_email: string;
  support_phone: string;
  /** Falls back to `support_phone` on the server when not set separately. */
  whatsapp_number: string;
  location: string;
  facebook_url: string;
  twitter_url: string;
  linkedin_url: string;
  instagram_url: string;
  tiktok_url: string;
}

/**
 * Rendered before the public request resolves (and when it fails).
 *
 * Mirroring the backend defaults keeps the first paint honest instead of
 * showing empty links; the fetch replaces them with whatever the admin saved.
 */
export const DEFAULT_SITE_CONTACT: SiteContact = {
  support_email: 'support@ascendingtitans.com',
  support_phone: '+234 700 000 0000',
  whatsapp_number: '+234 700 000 0000',
  location: 'Lagos, Nigeria',
  facebook_url: 'https://facebook.com/remonode',
  twitter_url: 'https://twitter.com/remonode',
  linkedin_url: 'https://linkedin.com/company/remonode',
  instagram_url: 'https://instagram.com/remonode',
  tiktok_url: '',
};

export interface AdminPlatformSettings {
  features: FeatureFlag[];
  default_landing_page?: string;
  birthday_eligibility: BirthdayEligibilityRule;
  birthday_notifications: BirthdayNotificationSettings;
  contact?: SiteContact;
  landing?: LandingContent;
  documents?: SiteDocuments;
}

/* ────────────────────────────────────────────
 * Landing page content
 * ──────────────────────────────────────────── */

/**
 * One frame of the landing-page hero carousel.
 *
 * `image_url` is whatever the administrator saved: a Cloudinary URL returned by
 * the upload endpoint, or any pasted CDN link. `service` is the short label the
 * slide promotes (it also titles the indicator for screen readers).
 */
export interface LandingHeroSlide {
  image_url: string;
  headline: string;
  subtext: string;
  service: string;
}

export interface LandingHero {
  /** The gold second line of the headline, e.g. "with Acceding Titans". */
  headline_accent: string;
  primary_cta_label: string;
  secondary_cta_label: string;
  slides: LandingHeroSlide[];
}

/**
 * A business shown in the "Businesses That Use …" strip.
 *
 * `logo` may be blank: the card then draws the gradient with `initials`.
 * `website` is normalised to an absolute https URL by the API.
 */
export interface ShowcaseBusiness {
  /** Present on responses; the admin editor keys rows by index instead. */
  id?: number;
  name: string;
  website: string;
  logo: string;
  /** Tailwind gradient utilities, e.g. "from-violet-600 to-indigo-600". */
  gradient: string;
  initials: string;
  rating: number;
  industry: string;
}

export interface LandingShowcase {
  heading_prefix: string;
  heading_accent: string;
  subheading: string;
  businesses: ShowcaseBusiness[];
}

export interface LandingContent {
  hero: LandingHero;
  showcase: LandingShowcase;
}

/**
 * Rendered before the public request resolves, and by the admin screen before
 * its payload arrives. Mirrors the backend defaults, so an installation that
 * never opened the settings screen looks and behaves exactly as before.
 */
export const DEFAULT_LANDING_CONTENT: LandingContent = {
  hero: {
    headline_accent: 'with Acceding Titans',
    primary_cta_label: 'Get Started Free',
    secondary_cta_label: 'Explore Services',
    slides: [
      {
        image_url:
          'https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1920&q=90',
        headline: 'Showcase Your Business',
        subtext:
          'Display your products and services to thousands of engaged entrepreneurs and grow your sales',
        service: 'Business Catalogue',
      },
      {
        image_url:
          'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1920&q=90',
        headline: 'Network & Collaborate',
        subtext:
          'Connect with like-minded business owners, find partners, and unlock unlimited opportunities',
        service: 'Community Networking',
      },
      {
        image_url:
          'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1920&q=90',
        headline: 'Promote Your Services',
        subtext:
          'Reach thousands of members with targeted advertising through text, images, and video content',
        service: 'Advertising Platform',
      },
      {
        image_url:
          'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1920&q=90',
        headline: 'Find Jobs & Opportunities',
        subtext:
          'Post gigs, find skilled professionals, and discover new business opportunities in your network',
        service: 'Job Opportunities',
      },
    ],
  },
  showcase: {
    heading_prefix: 'Businesses That Use',
    heading_accent: 'Acceding Titans',
    subheading:
      'Join hundreds of forward-thinking companies already growing their reach on our platform',
    businesses: [
      {
        name: 'Remonode',
        website: 'https://remonode.com',
        logo: 'https://api.remopay.remonode.com/remonode.jpg',
        gradient: 'from-violet-600 to-indigo-600',
        initials: 'RM',
        rating: 5.0,
        industry: 'Technology',
      },
      {
        name: 'Remopay',
        website: 'https://remopay.remonode.com',
        logo: 'https://api.remopay.remonode.com/remopay.png',
        gradient: 'from-emerald-500 to-teal-600',
        initials: 'RE',
        rating: 5.0,
        industry: 'Finance',
      },
      {
        name: 'Remonyx',
        website: 'https://bluewavedigital.ng',
        logo: 'https://api.remopay.remonode.com/remonyx.png',
        gradient: 'from-sky-500 to-blue-600',
        initials: 'BD',
        rating: 4.7,
        industry: 'Telcom',
      },
      {
        name: 'AFRIDataNG',
        website: 'https://afridata-cta.vercel.app',
        logo: 'https://api.remopay.remonode.com/AFRIDataNG.png',
        gradient: 'from-white to-white',
        initials: 'PB',
        rating: 4.6,
        industry: 'Telcom',
      },
      {
        name: 'MassAxis',
        website: 'https://massaxis.com',
        logo: 'https://api.remopay.remonode.com/massaxis.jpg',
        gradient: 'from-rose-500 to-pink-600',
        initials: 'AC',
        rating: 4.5,
        industry: 'Food & Beverage',
      },
      {
        name: 'LuxuryX',
        website: 'https://luxuryxtech.org.ng/',
        logo: 'https://api.remopay.remonode.com/luxuryx.png',
        gradient: 'from-red-500 to-rose-600',
        initials: 'LU',
        rating: 4.8,
        industry: 'Blockchain',
      },
      {
        name: 'feMOJ World',
        website: 'https://luxuryxtech.org.ng/',
        logo: 'https://api.remopay.remonode.com/femoj_world.png',
        gradient: 'from-red-500 to-rose-600',
        initials: 'FW',
        rating: 4.8,
        industry: 'E-Commerce',
      },
    ],
  },
};

/* ────────────────────────────────────────────
 * Public information pages
 * ──────────────────────────────────────────── */

/** A titled block of copy, used for the about-page cards. */
export interface DocumentCard {
  title: string;
  body: string;
}

/** One numbered section of a legal page. */
export interface DocumentSection {
  title: string;
  /** Paragraphs separated by blank lines. */
  body: string;
  bullets: string[];
}

export interface FaqQuestion {
  question: string;
  answer: string;
}

export interface FaqCategory {
  title: string;
  questions: FaqQuestion[];
}

export interface AboutDocument {
  title: string;
  title_accent: string;
  intro: string;
  values_heading: string;
  values_subheading: string;
  values: DocumentCard[];
  story_heading: string;
  story_heading_accent: string;
  /** Paragraphs separated by blank lines. */
  story_body: string;
  why_heading: string;
  why_subheading: string;
  why_items: DocumentCard[];
  mission_heading: string;
  mission_heading_accent: string;
  mission_subheading: string;
  mission_items: DocumentCard[];
}

export interface FaqDocument {
  eyebrow: string;
  title: string;
  title_accent: string;
  intro: string;
  categories: FaqCategory[];
  cta_heading: string;
  cta_body: string;
}

export interface LegalDocument {
  title: string;
  title_accent: string;
  intro: string;
  last_updated: string;
  sections: DocumentSection[];
  cta_heading: string;
  cta_body: string;
}

export interface SiteDocuments {
  about: AboutDocument;
  faq: FaqDocument;
  terms: LegalDocument;
  privacy: LegalDocument;
}

/**
 * Rendered before the public request resolves (and when it fails), and by the
 * admin editor before its payload arrives. Mirrors the backend defaults.
 */
export const DEFAULT_DOCUMENTS: SiteDocuments = {
  about: {
    title: 'Building the Future of Business',
    title_accent: 'Networking and Growth',
    intro:
      "We're creating the world's most trusted platform where entrepreneurs, business owners, and professionals connect, showcase their expertise, and grow together.",
    values_heading: 'Our Core Values',
    values_subheading: 'What guides everything we do',
    values: [
      {
        title: 'Community First',
        body: 'We build for our members. Their success is our success. Every feature, every decision prioritizes community value.',
      },
      {
        title: 'Authentic Growth',
        body: 'We believe in real connections and sustainable business growth. No shortcuts, no superficial metrics—just genuine opportunity.',
      },
      {
        title: 'Trust & Transparency',
        body: 'Your data is sacred. We maintain highest standards of security, privacy, and transparent communication with our community.',
      },
    ],
    story_heading: 'From Idea to',
    story_heading_accent: 'Community Movement',
    story_body:
      "In 2024, our founders observed a critical gap in Africa's business ecosystem. Talented entrepreneurs were struggling to find reliable networks, lacking visibility for their products, and missing opportunities for meaningful collaboration.\n\nThey envisioned a platform where any business owner—regardless of size or location—could access a thriving community of like-minded professionals, showcase their work, and unlock real growth opportunities.\n\nWhat started as a simple idea has transformed into a thriving community of 10,000+ entrepreneurs across Africa. Every day, our members are making meaningful connections, closing deals, and building sustainable businesses together.\n\nToday, we're not just building a platform—we're building a movement for entrepreneurial empowerment.",
    why_heading: 'Why Choose Our Community?',
    why_subheading: 'Built for real entrepreneurs who want real results',
    why_items: [
      {
        title: 'Vetted Members',
        body: "Every member is verified. You're networking with serious entrepreneurs, not tire-kickers.",
      },
      {
        title: 'Instant Visibility',
        body: 'Your business catalogue reaches 10K+ qualified members actively looking for products and services.',
      },
      {
        title: 'Real Opportunities',
        body: 'Referrals, partnerships, job openings, and collaborations—tangible growth for your business.',
      },
      {
        title: 'Organized Platform',
        body: 'Intuitive interface designed specifically for business networking. No clutter, no noise.',
      },
      {
        title: 'Member Recognition',
        body: 'Birthday rewards, featured profiles, and recognition badges keep your business top-of-mind.',
      },
      {
        title: 'Community Support',
        body: 'Active community forums, expert guidance, and member-to-member support 24/7.',
      },
      {
        title: 'Direct Connection',
        body: 'WhatsApp integration and in-app messaging for seamless professional communication.',
      },
      {
        title: 'Growth Analytics',
        body: 'Track your visibility, referrals, and ROI with detailed member analytics dashboards.',
      },
    ],
    mission_heading: 'Our',
    mission_heading_accent: 'Mission & Impact',
    mission_subheading: 'Creating lasting change in African entrepreneurship',
    mission_items: [
      {
        title: 'Entrepreneur Empowerment',
        body: 'We level the playing field. Giving small business owners access to the same networking and visibility tools as large corporations.',
      },
      {
        title: 'Economic Growth',
        body: 'Supporting sustainable business growth across Africa. When our members succeed, local economies grow stronger.',
      },
      {
        title: 'Community Building',
        body: 'Beyond transactions, we foster genuine relationships. Real friendships, real partnerships, real community.',
      },
    ],
  },
  faq: {
    eyebrow: 'Common Questions',
    title: 'Frequently Asked',
    title_accent: 'Questions',
    intro:
      'Find answers to common questions about joining our community, managing your profile, and growing your business.',
    categories: [
      {
        title: 'Getting Started',
        questions: [
          {
            question: 'How do I create a community account?',
            answer:
              'Visit our website or download our app, click "Create Account", fill in your details, and verify your email and phone number. The process takes just 5 minutes.',
          },
          {
            question: 'What membership tier should I choose?',
            answer:
              'Regular ($2,000/month) for basic access, VIP ($3,500/month) for enhanced visibility, or VVIP ($5,000/month) for premium features including video ads and analytics.',
          },
          {
            question: 'Is there an age requirement?',
            answer: 'Yes, you must be at least 18 years old to join our community platform.',
          },
          {
            question: 'Can I change my membership tier?',
            answer:
              'Yes, you can upgrade or downgrade your membership anytime. Changes take effect in your next billing cycle.',
          },
        ],
      },
      {
        title: 'Business Networking',
        questions: [
          {
            question: 'How do I create my business profile?',
            answer:
              'After registration, go to your profile and add your business information, photos, services, and products. VIP members can list up to 5 products; VVIP members have unlimited listings.',
          },
          {
            question: 'How many people can see my listing?',
            answer:
              'All 10,000+ active community members can discover your business catalogue. VIP and VVIP members get featured placements and higher visibility.',
          },
          {
            question: 'Can I advertise my business?',
            answer:
              'Yes! Use our advertising platform to promote with text, images, and short videos. VVIP members get 5-minute video ads and custom profile designs.',
          },
        ],
      },
      {
        title: 'Messaging & Collaboration',
        questions: [
          {
            question: 'How do I connect with other members?',
            answer:
              'Browse profiles, send direct messages via WhatsApp or in-app chat, and join community discussions to build genuine business relationships.',
          },
          {
            question: 'Are there any communication guidelines?',
            answer:
              'Yes, all communication must be professional and respectful. We have zero tolerance for harassment or fraudulent behavior.',
          },
          {
            question: 'Can I export my contacts?',
            answer:
              'You can save contact information from member profiles. However, member data is protected under our privacy policy.',
          },
        ],
      },
      {
        title: 'Referrals & Rewards',
        questions: [
          {
            question: 'How do I earn referral bonuses?',
            answer:
              'Share your unique referral link. When someone joins through your link and pays their first membership fee, you earn commission based on the tier they choose.',
          },
          {
            question: 'Do I get birthday rewards?',
            answer:
              "Yes! In your birthday month, members with 8 or more months of active subscription receive a gift from a fellow member's business; newer members get a shoutout. Your network can also plan a surprise on your Birthdays page.",
          },
          {
            question: 'How are rewards paid?',
            answer:
              'Referral and reward bonuses are credited to your account wallet. You can withdraw them or use them to pay future membership fees.',
          },
        ],
      },
      {
        title: 'Community Features',
        questions: [
          {
            question: 'What is the job opportunities section?',
            answer:
              "Members can post and find gigs, freelance work, and job opportunities. It's a great way to expand your business and connect with talent.",
          },
          {
            question: 'How do I report inappropriate behavior?',
            answer:
              'Use the report function on any profile or message. Our moderation team reviews reports within 24 hours and takes appropriate action.',
          },
          {
            question: 'Is my data secure?',
            answer:
              'Yes! We use bank-level encryption, two-factor authentication, and regular security audits to protect your information.',
          },
        ],
      },
    ],
    cta_heading: 'Still Have Questions?',
    cta_body:
      "Can't find the answer you're looking for? Our support team is available 24/7 to help you.",
  },
  terms: {
    title: 'Terms of',
    title_accent: 'Service',
    intro:
      'Please read these terms carefully before using our community platform. By accessing our services, you agree to be bound by these terms.',
    last_updated: 'June 23, 2026',
    sections: [
      {
        title: 'Acceptance of Terms',
        body: 'By accessing and using our community platform (website, mobile app, and services), you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our services. This platform is designed for entrepreneurs, business owners, and professionals seeking to network and grow their businesses.',
        bullets: [],
      },
      {
        title: 'User Eligibility',
        body: 'To use our platform, you must:',
        bullets: [
          'You must be at least 18 years old to use our platform',
          'You must provide accurate and complete information during registration',
          'You are responsible for maintaining the confidentiality of your account credentials',
          'You must not use the platform for any illegal or unauthorized purpose',
        ],
      },
      {
        title: 'Platform Services',
        body: 'Our platform provides comprehensive business networking services including:',
        bullets: [
          'Business catalogue listings and product/service showcasing',
          'Direct member-to-member messaging and networking',
          'Community networking and collaboration opportunities',
          'Birthday rewards and member recognition programs',
          'Advertising platform for business promotion',
          'Job and gig opportunities marketplace',
        ],
      },
      {
        title: 'Member Conduct',
        body: 'As a community member, you agree to:',
        bullets: [
          'Conduct yourself professionally and respectfully in all interactions',
          'Not engage in harassment, discrimination, or inappropriate behavior',
          'Provide genuine and accurate information in your profile and listings',
          'Not attempt to scam, defraud, or mislead other members',
          'Respect intellectual property rights and confidentiality',
        ],
      },
      {
        title: 'Membership Fees',
        body: 'Our platform offers three membership tiers with corresponding monthly fees:',
        bullets: [
          'Regular: ₦2,000/month - Basic access and networking features',
          'VIP: ₦3,500/month - Enhanced visibility and priority support',
          'VVIP: ₦5,000/month - Premium features including video ads and custom profiles',
          "Fees are subject to change with 14 days' notice.",
        ],
      },
      {
        title: 'Dispute Resolution',
        body: 'In case of disputes between members or with our platform:',
        bullets: [
          'Contact our support team within 30 days of the incident',
          'Provide detailed documentation and evidence',
          'Cooperate fully with our investigation process',
          'Accept our determination after thorough review',
        ],
      },
      {
        title: 'Account Suspension',
        body: 'We reserve the right to suspend or terminate accounts if:',
        bullets: [
          'Terms of Service violations occur',
          'Fraudulent or suspicious activity is detected',
          'Illegal activities are suspected',
          'Professional conduct standards are violated',
          'False or misleading information is provided',
        ],
      },
      {
        title: 'Limitation of Liability',
        body: 'To the maximum extent permitted by law, we shall not be liable for indirect, incidental, special, or consequential damages arising from your use of the platform, including loss of data or business interruption. Users interact with each other at their own risk.',
        bullets: [],
      },
      {
        title: 'Modifications to Terms',
        body: 'We reserve the right to modify these Terms of Service at any time. Changes will be effective upon posting. Your continued use of the platform constitutes acceptance of modified terms. We will notify users of significant changes via email or platform notification.',
        bullets: [],
      },
      {
        title: 'Governing Law',
        body: 'These Terms of Service are governed by and construed in accordance with the laws of Nigeria and the African Union, without regard to its conflict of law provisions.',
        bullets: [],
      },
    ],
    cta_heading: 'Have Questions?',
    cta_body:
      "If you have any questions about these Terms of Service, please don't hesitate to reach out to our support team. We're here to help clarify any concerns.",
  },
  privacy: {
    title: 'Privacy',
    title_accent: 'Policy',
    intro:
      "We're committed to protecting your privacy and being transparent about how we handle your data. Read our comprehensive privacy policy.",
    last_updated: 'June 23, 2026',
    sections: [
      {
        title: 'Introduction',
        body: 'We are committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our community platform.',
        bullets: [],
      },
      {
        title: 'Information We Collect',
        body: 'We collect personal information (name, email, phone), profile data, business information, communication data, and device/usage information to provide and improve our services.',
        bullets: [],
      },
      {
        title: 'How We Use Your Information',
        body: 'We use your information to verify accounts, provide networking services, send updates, improve the platform, and ensure community safety and compliance with regulations.',
        bullets: [],
      },
      {
        title: 'Data Security',
        body: 'We implement industry-standard security measures including encryption, secure servers, two-factor authentication, and regular security audits to protect your data.',
        bullets: [],
      },
      {
        title: 'Data Sharing',
        body: 'We do not sell your data. We only share information with service providers, compliance authorities, and business partners when necessary with your consent.',
        bullets: [],
      },
      {
        title: 'Your Rights',
        body: 'You have the right to access, correct, delete, or export your personal data. You can also opt-out of marketing communications at any time.',
        bullets: [],
      },
      {
        title: 'Cookies & Tracking',
        body: 'We use cookies to enhance your experience, remember preferences, and improve platform functionality. You can control cookies through your browser settings.',
        bullets: [],
      },
      {
        title: 'Data Retention',
        body: 'We retain account information for the duration of your membership plus reasonable periods for legal compliance. Transaction records are kept according to regulatory requirements.',
        bullets: [],
      },
      {
        title: "Children's Privacy",
        body: 'Our platform is not intended for users under 18 years old. We do not knowingly collect data from minors and will delete any such data immediately.',
        bullets: [],
      },
      {
        title: 'Policy Updates',
        body: 'We may update this Privacy Policy. Significant changes will be communicated via email or platform notification. Your continued use constitutes acceptance.',
        bullets: [],
      },
    ],
    cta_heading: 'Your Data is Safe',
    cta_body:
      'We take your privacy seriously and implement industry-leading security measures to protect your information. Your trust is our priority.',
  },
};

export interface FeatureMapResponse {
  features: Record<string, boolean>;
  /**
   * The reason each unavailable feature is unavailable. Absent on older
   * backends; treat a missing entry as "unavailable for an unknown reason".
   */
  unavailable?: Record<string, FeatureUnavailableReason>;
  /** The member's plan entitlement, used by the billing page. */
  plan?: MemberPlanEntitlement;
  /** Labels and grouping for every plan-gated feature key. */
  catalogue?: FeatureCatalogueEntry[];
  /**
   * The administrator-configured default landing page for the member
   * dashboard (e.g. `/dashboard/birthdays`), resolved against this member.
   * `/dashboard` when nothing (valid) is configured.
   */
  default_landing_page?: string;
}
