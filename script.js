const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.primary-nav');

menuButton?.addEventListener('click', () => {
  const expanded = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!expanded));
  menuButton.setAttribute('aria-label', expanded ? 'Abrir menu' : 'Fechar menu');
  nav.classList.toggle('is-open', !expanded);
});

nav?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
  nav.classList.remove('is-open');
  menuButton?.setAttribute('aria-expanded', 'false');
  menuButton?.setAttribute('aria-label', 'Abrir menu');
}));

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const parallaxLayers = [...document.querySelectorAll('[data-parallax]')];
let scrollScheduled = false;
function paintParallax() {
  if (!reduceMotion && window.innerWidth > 700) {
    const vh = window.innerHeight;
    for (const layer of parallaxLayers) {
      const section = layer.parentElement;
      const rect = section.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > vh) continue;
      const shift = (rect.top + rect.height / 2 - vh / 2) * Number(layer.dataset.parallax);
      layer.style.transform = `translate3d(0, ${shift}px, 0)`;
    }
  }
  scrollScheduled = false;
}
window.addEventListener('scroll', () => {
  if (scrollScheduled) return;
  scrollScheduled = true;
  requestAnimationFrame(paintParallax);
}, { passive: true });
window.addEventListener('resize', paintParallax);
paintParallax();

if (window.gsap && !reduceMotion) {
  if (window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  const heroTimeline = gsap.timeline({ defaults: { ease: 'power4.out' } });
  heroTimeline.fromTo('.title-line > span',
    { yPercent: 115, autoAlpha: 0 },
    { yPercent: 0, autoAlpha: 1, duration: 1, stagger: 0.14 }
  ).fromTo('.eyebrow, .hero-lead, .hero-copy, .hero-content > .button',
    { y: 22, autoAlpha: 0 },
    { y: 0, autoAlpha: 1, duration: 0.65, stagger: 0.1 },
    '-=0.45'
  );

  // Cada seção apresenta título e conteúdo em sequência quando entra na tela.
  gsap.utils.toArray('.section-title:not(#hero-title)').forEach((title) => {
    gsap.fromTo(title,
      { y: 38, autoAlpha: 0, clipPath: 'inset(0 0 12% 0)' },
      { y: 0, autoAlpha: 1, clipPath: 'inset(0 0 0% 0)', duration: 0.8, ease: 'power3.out',
        scrollTrigger: { trigger: title, start: 'top 86%', once: true } }
    );
  });

  const animateGroup = (selector, stagger) => {
    gsap.utils.toArray(selector).forEach((group) => {
      gsap.fromTo(group.children,
        { y: 28, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.65, stagger, ease: 'power3.out',
          scrollTrigger: { trigger: group, start: 'top 84%', once: true } }
      );
    });
  };
  animateGroup('.product-grid', 0.12);
  animateGroup('.benefit-list', 0.13);
  animateGroup('.diff-grid', 0.14);

  gsap.utils.toArray('.section-index, .section-intro, .benefit-heading > p, .quote-copy > p:not(.section-index), .quote-copy .button, .quote-copy small, .quote-form')
    .forEach((item) => {
      gsap.fromTo(item,
        { y: 22, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.65, ease: 'power3.out',
          scrollTrigger: { trigger: item, start: 'top 90%', once: true } }
      );
    });
}

document.querySelector('#quote-form')?.addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const data = new FormData(form);
  const message = [
    'Olá, Ecoboxes! Gostaria de solicitar um orçamento.',
    `Nome: ${data.get('nome')}`,
    `E-mail: ${data.get('email')}`,
    `Empresa: ${data.get('empresa') || 'Não informado'}`,
    `Mensagem: ${data.get('mensagem')}`,
  ].join('\n');
  const url = `https://wa.me/551935157616?text=${encodeURIComponent(message)}`;
  form.querySelector('.form-note').textContent = 'Abrindo o WhatsApp com os dados preenchidos. Você poderá revisar e enviar a mensagem por lá.';
  window.open(url, '_blank', 'noopener,noreferrer');
});
