/* =============================================
   CURSED ARCADE — Script principal
   Parallax, reveal au scroll, particules maudites
   ============================================= */

(() => {
  'use strict';

  // --- Effet parallax au scroll ---
  const coucheFond   = document.querySelector('.layer-parallax--fond');
  const coucheMilieu = document.querySelector('.layer-parallax--milieu');

  let enCours = false;

  function updateParallax() {
    const scrollY = window.scrollY;
    if (coucheFond)   coucheFond.style.transform   = `translateY(${scrollY * 0.25}px) scale(1.1)`;
    if (coucheMilieu) coucheMilieu.style.transform  = `translateY(${scrollY * 0.15}px) scale(1.05)`;
    enCours = false;
  }

  window.addEventListener('scroll', () => {
    if (!enCours) {
      requestAnimationFrame(updateParallax);
      enCours = true;
    }
  }, { passive: true });

  // --- Apparition des jeux au scroll (IntersectionObserver) ---
  const listeCartes = document.querySelectorAll('.carte-jeu');

  const observateur = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observateur.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

  listeCartes.forEach(carte => observateur.observe(carte));

  // --- Smooth scroll pour le bouton hero ---
  const btnScroll = document.getElementById('btn-scroll');
  if (btnScroll) {
    btnScroll.addEventListener('click', (e) => {
      e.preventDefault();
      document.getElementById('jeux')?.scrollIntoView({ behavior: 'smooth' });
    });
  }

  // --- Systeme de particules (energie maudite) ---
  const canvas = document.createElement('canvas');
  canvas.id = 'canvas-particules';
  document.body.prepend(canvas);

  const ctx = canvas.getContext('2d');
  let largeur, hauteur;
  const particules = [];
  const NB_PARTICULES = 45;

  const COULEURS = [
    'rgba(155, 89, 208, ',   // violet JJK
    'rgba(197, 108, 240, ',  // violet clair
    'rgba(201, 168, 76, ',   // or pirate
  ];

  function redimensionner() {
    largeur = canvas.width  = window.innerWidth;
    hauteur = canvas.height = window.innerHeight * 3;
  }

  class Particule {
    constructor() { this.reset(true); }

    reset(initial = false) {
      this.x  = Math.random() * largeur;
      this.y  = initial ? Math.random() * hauteur : hauteur + 20;
      this.r  = Math.random() * 2.5 + 0.5;
      this.vx = (Math.random() - 0.5) * 0.3;
      this.vy = -(Math.random() * 0.5 + 0.15);
      this.alpha = Math.random() * 0.5 + 0.1;
      this.couleur = COULEURS[Math.floor(Math.random() * COULEURS.length)];
      this.vie = 0;
      this.vieMax = Math.random() * 600 + 300;
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;
      this.vie++;

      // Fade in puis fade out
      const progression = this.vie / this.vieMax;
      if (progression < 0.1) {
        this.alphaActuel = this.alpha * (progression / 0.1);
      } else if (progression > 0.7) {
        this.alphaActuel = this.alpha * (1 - (progression - 0.7) / 0.3);
      } else {
        this.alphaActuel = this.alpha;
      }

      if (this.vie >= this.vieMax || this.y < -20) this.reset();
    }

    dessiner() {
      ctx.beginPath();
      ctx.arc(this.x, this.y - window.scrollY * 0.5, this.r, 0, Math.PI * 2);
      ctx.fillStyle = this.couleur + this.alphaActuel + ')';
      ctx.fill();
    }
  }

  function initParticules() {
    particules.length = 0;
    for (let i = 0; i < NB_PARTICULES; i++) {
      particules.push(new Particule());
    }
  }

  function boucleAnimation() {
    ctx.clearRect(0, 0, largeur, hauteur);
    particules.forEach(p => { p.update(); p.dessiner(); });
    requestAnimationFrame(boucleAnimation);
  }

  // Init
  redimensionner();
  initParticules();
  boucleAnimation();

  window.addEventListener('resize', () => {
    redimensionner();
    initParticules();
  });

})();
