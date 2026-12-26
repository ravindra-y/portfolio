export interface ReportItem {
  id: string;
  date: string;
  from: string;
  quote: string;
  barBgClass: string;
  textClass: string;
  hoverBorderClass: string;
  starClass: string;
}

export const REPORTS: ReportItem[] = [
  {
    id: 'REPORT_001.log',
    date: '2025.txt',
    from: 'FROM: Student @ L J University',
    quote:
      '"Ravindra Proved no matter how pressure or less time is he makes projects complete outstandingly"',
    barBgClass: 'bg-neo-green',
    textClass: 'text-neo-green',
    hoverBorderClass: 'hover:border-neo-green/50',
    starClass: 'text-neo-green/60',
  },
  {
    id: 'REPORT_002.log',
    date: '2025.txt',
    from: 'FROM: CEO @ Alpha Consultancy',
    quote:
      '"Fast, reliable, and actually has good taste in design. A rare combination."',
    barBgClass: 'bg-neo-blue',
    textClass: 'text-neo-blue',
    hoverBorderClass: 'hover:border-neo-blue/50',
    starClass: 'text-neo-blue/60',
  },
  {
    id: 'REPORT_003.log',
    date: '2025.txt',
    from: 'FROM: Student @ L J University',
    quote:
      '"Cleanest code I\'ve seen in years. He knows how to handle complex state management."',
    barBgClass: 'bg-neo-pink',
    textClass: 'text-neo-pink',
    hoverBorderClass: 'hover:border-neo-pink/50',
    starClass: 'text-neo-pink/60',
  },
  {
    id: 'REPORT_004.log',
    date: '2025.txt',
    from: 'FROM: Dev @ CreativeChaos',
    quote: '"Creative designing idea and provided a Unique UI experience."',
    barBgClass: 'bg-neo-purple',
    textClass: 'text-neo-purple',
    hoverBorderClass: 'hover:border-neo-purple/50',
    starClass: 'text-neo-purple/60',
  },
  {
    id: 'REPORT_005.log',
    date: '2025.txt',
    from: 'FROM: UX Designer @ TechFlow',
    quote:
      '"Highly intuitive UX. Delivered exactly what we needed before we even knew we needed it."',
    barBgClass: 'bg-neo-orange',
    textClass: 'text-neo-orange',
    hoverBorderClass: 'hover:border-neo-orange/50',
    starClass: 'text-neo-orange/60',
  },
];
