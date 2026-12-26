import type { ImageMetadata } from 'astro';
import nightSkyImg from '../assets/images/night-sky.webp';
import focusTrackImg from '../assets/images/FocusTrack.webp';
import dependencyTrustImg from '../assets/images/Dependency-Trust-Analyzer.webp';
import aiMediaPlayerImg from '../assets/images/Ai-Media-Player.webp';
import leethubImg from '../assets/images/leethub.webp';

export interface ProjectItem {
  title: string;
  description: string;
  image: ImageMetadata;
  alt: string;
  tags: string[];
  repoUrl: string;
  hoverTitleClass: string;
}

export const PROJECTS: ProjectItem[] = [
  {
    title: 'NightSky CG',
    description:
      'NIGHTSKY CG is a modern, dark-mode optimized web application designed for astronomy enthusiasts to discover and track the best stargazing locations across Chhattisgarh. Featuring a dynamic, animated starfield UI and an interactive district-wise map, the platform analyzes crucial visibility metrics including cloud cover, light pollution index (Bortle/SQM), and humidity to recommend optimal observation windows. Beautifully visualized data meets immersive design.',
    image: nightSkyImg,
    alt: 'NightSky CG - Astronomy and stargazing location tracker for Chhattisgarh by Ravindra',
    tags: ['AI/ML', 'Python', 'Browser-Extension', 'Frontend'],
    repoUrl: 'https://github.com/ravindra-y/VisionFlow.git',
    hoverTitleClass: 'group-hover:text-neo-red',
  },
  {
    title: 'FocusTrack',
    description:
      'A lightweight, browser-based FocusTrack that helps you log tasks quickly and visualize where your time goes—so you can stay consistent, accountable, and more productive.',
    image: focusTrackImg,
    alt: 'FocusTrack - Productivity tool for tracking daily activities by Ravindra',
    tags: ['JavaScript', 'HTML', 'CSS'],
    repoUrl: 'https://github.com/ravindra-y/FocusTrack',
    hoverTitleClass: 'group-hover:text-neo-blue',
  },
  {
    title: 'Dependency Trust Analyzer',
    description:
      'AI-powered CLI that scores trust signals, scans licenses, and flags risky packages for safer JavaScript dependencies.',
    image: dependencyTrustImg,
    alt: 'Dependency Trust Analyzer - AI-powered dependency risk CLI by Ravindra',
    tags: ['Node.js', 'JavaScript', 'CLI', 'License Scan'],
    repoUrl: 'https://github.com/ravindra-y/Dependency-Trust-Analyzer',
    hoverTitleClass: 'group-hover:text-neo-pink',
  },
  {
    title: 'AI MEDIA PLAYER',
    description:
      'Built a high-fidelity web player that makes discovery feel instant through AI search, animated visuals, and smooth playback interactions.',
    image: aiMediaPlayerImg,
    alt: 'AI Media Player - High-fidelity web player with AI search by Ravindra',
    tags: ['HTML', 'CSS', 'JavaScript', 'Tailwind CSS', 'Font Awesome'],
    repoUrl: 'https://github.com/ravindra-y/Ai-Media-Player',
    hoverTitleClass: 'group-hover:text-neo-orange',
  },
  {
    title: 'LeetHub',
    description:
      'Enhanced and maintained an open-source Chrome extension that automatically syncs accepted LeetCode solutions to GitHub. Updated it for modern LeetCode changes, improved synchronization reliability, and refined the workflow for organizing and pushing coding solutions. Helps developers maintain a consistent GitHub coding history while keeping algorithm and data-structure practice in one place.',
    image: leethubImg,
    alt: 'LeetHub Chrome extension for syncing LeetCode solutions to GitHub',
    tags: ['JavaScript', 'Chrome Extension', 'GitHub API', 'LeetCode', 'Automation'],
    repoUrl: 'https://github.com/ravindra-y?tab=repositories',
    hoverTitleClass: 'leethub-title',
  },
];
