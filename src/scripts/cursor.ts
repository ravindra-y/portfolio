const cursor = document.getElementById('cursor');

if (cursor) {
  document.addEventListener('mousemove', (e: MouseEvent) => {
    cursor.style.left = `${e.clientX}px`;
    cursor.style.top = `${e.clientY}px`;
    cursor.style.transform = 'translate(-50%, -50%)';
  });

  const hoverElements = document.querySelectorAll<HTMLElement>(
    '.cursor-hover, a, button, input, textarea',
  );

  hoverElements.forEach((el) => {
    el.addEventListener('mouseenter', () => {
      cursor.style.width = '60px';
      cursor.style.height = '60px';
      cursor.style.backgroundColor = '#FBFF48';
      cursor.style.mixBlendMode = 'normal';
      cursor.style.border = '2px solid black';
    });

    el.addEventListener('mouseleave', () => {
      cursor.style.width = '24px';
      cursor.style.height = '24px';
      cursor.style.backgroundColor = '#fff';
      cursor.style.mixBlendMode = 'difference';
      cursor.style.border = 'none';
    });
  });
}
