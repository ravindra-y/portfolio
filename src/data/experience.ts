export interface ExperienceItem {
  role: string;
  period: string;
  org: string;
  dotBgClass: string;
  orgTextClass: string;
  bullets: string[];
}

export const EXPERIENCES: ExperienceItem[] = [
  {
    role: 'Forward Deployed Engineer Intern',
    period: 'Nov 2026 - PRESENT',
    org: '@ Zero7.space | Applied AI Studio (Hybrid)',
    dotBgClass: 'bg-neo-orange',
    orgTextClass: 'text-neo-orange',
    bullets: [
      'Building real-world AI products for real clients alongside the Applied AI Studio engineering team',
      'Owning engineering tasks end-to-end and shipping outcome-driven deliverables on schedule with high quality',
      'Collaborating in a 6-month hybrid internship through daily updates, weekly progress reports, and rapid adoption of AI tools',
    ],
  },
  {
    role: 'AI License Risk Analyzer (CLI Tool)',
    period: 'Apr 2026',
    org: '@ GitHub Dev Days | MLH x Google Gemini',
    dotBgClass: 'bg-neo-purple',
    orgTextClass: 'text-neo-purple',
    bullets: [
      'Developed a CLI tool to automate dependency risk analysis across license, security, and supply-chain dimensions',
      'Reduced manual compliance effort by classifying open-source licenses into actionable risk categories',
      'Integrated AI (Google Gemini) to generate concise risk explanations and remediation steps',
      'Built a trust scoring system (0-100) to quantify project safety and highlight critical dependencies',
      'Enhanced developer experience with structured reports, JSON export, and terminal UI',
    ],
  },
  {
    role: 'HACKATHON FINALIST (TOP 20 TEAMS)',
    period: 'Mar 2026',
    org: '@ TechSprint 2026 | GDG On Campus, SSTC',
    dotBgClass: 'bg-neo-red',
    orgTextClass: 'text-neo-red',
    bullets: [
      'Selected among Top 20 teams for demonstrating technical excellence at TechSprint 2026 Hackathon.',
      'Built an innovative solution under tight deadlines, focusing on problem-solving and collaboration.',
      'Participated in a Google-supported hackathon (GDG On Campus + Hack2Skill).',
    ],
  },
  {
    role: 'WEB DEVELOPMENT HACKATHON',
    period: 'Dec 2025',
    org: '@ KK Modi University (SITEFORGE 1.0)',
    dotBgClass: 'bg-neo-green',
    orgTextClass: 'text-neo-green',
    bullets: [
      'Secured 2nd position in SITEFORGE 1.0, a pan-India web development contest.',
      'Built CropShare, a platform connecting farmers and NGOs to facilitate crop selling and reduce waste.',
      'Designed an intuitive web interface for seamless communication and transactions.',
      'Collaborated in Team VisionFlow to develop and present the solution.',
    ],
  },
  {
    role: 'FRONTEND DEVELOPER (Hackathon)',
    period: 'Nov 2025',
    org: '@ AAYAM | The Astro Club, BIT Durg',
    dotBgClass: 'bg-neo-pink',
    orgTextClass: 'text-neo-pink',
    bullets: [
      'Secured 2nd place (Runner-Up) in Hack The Cosmos under the Low Code Track (Frontend).',
      'Developed a Night Sky Monitoring Website to track stars, constellations, and sky events.',
      'Developed an innovative frontend solution as part of Team VisionFlow.',
      'Focused on responsive UI design, performance optimization, and user experience.',
    ],
  },
  {
    role: 'IDEA PITCHING / TECH EVENT PARTICIPANT',
    period: 'Sep 2025',
    org: '@ Shri Shankaracharya Technical Campus',
    dotBgClass: 'bg-neo-blue',
    orgTextClass: 'text-neo-blue',
    bullets: [
      'Secured 3rd position in “Utthan” (Idea Pitching / Coding Competition).',
      'Pitched a Quantum-Secure Messaging Client focused on enhancing communication security using advanced cryptographic concepts.',
      'Collaborated as part of Team InnovateX to design and present the solution.',
      'Awarded Certificate of Excellence for performance and innovation.',
    ],
  },
];
