import Lenis from 'lenis';

const lenis = new Lenis({
  autoRaf: true,
  anchors: true,
});

document.addEventListener('click', (event) => {
  const link = (event.target as Element | null)?.closest('a[href="#"]');
  if (!link) return;
  event.preventDefault();
  lenis.scrollTo(0);
});
