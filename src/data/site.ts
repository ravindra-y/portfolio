export interface NavLink {
  label: string;
  href: string;
  highlight?: boolean;
}

export interface SocialLink {
  label: string;
  href: string;
  iconClass: string;
  hoverColorClass: string;
}

export interface FooterLink {
  label: string;
  href: string;
}

export const SITE = {
  title: 'RAVINDRA | Full Stack Developer',
  brand: 'RAVINDRA.exe',
  footerBrand: 'RAVINDRA.',
  description:
    "Ravindra | Professional Full Stack Developer specializing in high-performance NeoBrutalist web experiences. Let's build the future with raw aesthetics.",
  ogDescription:
    'Professional Full Stack Developer specializing in high-performance NeoBrutalist web experiences.',
  keywords:
    'Ravindra, Full Stack Developer, NeoBrutalist, Portfolio, Web Development, UI/UX, Javascript, React',
  author: 'Ravindra',
  url: 'https://portfolio-sable-iota-14.vercel.app/',
  ogImage: '/og-image.webp',
  favicon: '/favicon.png',
  resumePath: '/resume/ravindra-resume.pdf',
  themeColor: '#121212',
  gtmId: 'GTM-TLNG322R',
  email: 'ravindray.dev@gmail.com',
  emailComposeUrl:
    'https://mail.google.com/mail/?view=cm&fs=1&to=ravindray.dev@gmail.com',
  location: 'Remote / Earth',
  githubUsername: 'ravindra-y',
  githubUrl: 'https://github.com/ravindra-y',
  githubReposUrl: 'https://github.com/ravindra-y?tab=repositories',
  leetcodeUsername: 'ravindra-y',
  leetcodeUrl: 'https://leetcode.com/u/ravindra-y/',
  marqueeText:
    '/// OPEN FOR WORK /// FULL STACK DEVELOPMENT /// UI/UX DESIGN /// WEB3 READY /// ACCESSIBLE /// FAST /// SECURE /// OPEN FOR WORK /// FULL STACK DEVELOPMENT ///',
  copyright: '© 2026 RAVINDRA.exe // SYSTEM_END',
} as const;

export const NAV_LINKS: NavLink[] = [
  { label: '/ABOUT', href: '#about' },
  { label: '/SKILLS', href: '#skills' },
  { label: '/LOGS', href: '#experience' },
  { label: '/WORK', href: '#projects' },
  { label: 'HIRE ME', href: '#contact', highlight: true },
];

export const FOOTER_LINKS: FooterLink[] = [
  { label: 'Home', href: '#' },
  { label: 'Works', href: '#projects' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
];

export const SOCIAL_LINKS: SocialLink[] = [
  {
    label: 'LeetCode',
    href: 'https://leetcode.com/u/ravindra-y/',
    iconClass: 'ri-code-fill',
    hoverColorClass: 'hover:text-neo-blue',
  },
  {
    label: 'Instagram',
    href: 'https://www.instagram.com/i.ravindray/',
    iconClass: 'ri-instagram-fill',
    hoverColorClass: 'hover:text-neo-pink',
  },
  {
    label: 'GitHub',
    href: 'https://github.com/ravindra-y',
    iconClass: 'ri-github-fill',
    hoverColorClass: 'hover:text-neo-yellow',
  },
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/ravindra-ya/',
    iconClass: 'ri-linkedin-fill',
    hoverColorClass: 'hover:text-neo-purple',
  },
];

export const PERSON_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: SITE.author,
  url: SITE.url,
  jobTitle: 'Full Stack Developer',
  image: `${SITE.url.replace(/\/$/, '')}${SITE.ogImage}`,
  knowsAbout: [
    'React',
    'Python',
    'Java',
    'Node.js',
    'Django',
    'Three.js',
    'UI/UX Design',
    'NeoBrutalist Design',
  ],
  sameAs: [SITE.githubUrl, SITE.leetcodeUrl],
  description: SITE.description,
};
