/* ==========================================================================
   DOSA HAAT - INTERACTION & EXPERIENCE LOGIC
   ========================================================================== */

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

document.addEventListener('DOMContentLoaded', () => {
  
  // 0. CUSTOM MOUSE CURSOR & MAGNETIC BUTTON
  const cursorDot = document.getElementById('cursor-dot');
  const cursorTrail = document.getElementById('cursor-trail');
  const interactables = document.querySelectorAll('a, button, input, select');

  // Move cursor
  window.addEventListener('mousemove', (e) => {
    if (cursorDot) {
      gsap.to(cursorDot, { x: e.clientX, y: e.clientY, duration: 0.1, ease: "power2.out" });
    }
    if (cursorTrail) {
      gsap.to(cursorTrail, { x: e.clientX, y: e.clientY, duration: 0.4, ease: "power2.out" });
    }
  });

  // Hover states
  interactables.forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursorTrail?.classList.add('hovered');
      if (cursorDot) cursorDot.style.opacity = '0';
    });
    el.addEventListener('mouseleave', () => {
      cursorTrail?.classList.remove('hovered');
      if (cursorDot) cursorDot.style.opacity = '1';
    });
  });

  // Magnetic Button Effect
  const magneticBtns = document.querySelectorAll('.btn-outline, .btn-outline-gold');
  magneticBtns.forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      
      gsap.to(btn, { x: x * 0.3, y: y * 0.3, duration: 0.4, ease: "power2.out" });
    });
    btn.addEventListener('mouseleave', () => {
      gsap.to(btn, { x: 0, y: 0, duration: 0.8, ease: "elastic.out(1, 0.3)" });
    });
  });

  // 0.5. ENTRANCE ANIMATION (GSAP)
  const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
  window.heroTimeline = tl;

  tl.to('.hero-text-line', {
    y: '0%',
    opacity: 1,
    duration: 1.2,
    stagger: 0.15,
    delay: 0.2
  }, 0);

  tl.fromTo('#threejs-canvas-container', 
    { scale: 0.7, opacity: 0 }, 
    { scale: 1, opacity: 1, duration: 2, ease: "expo.out" }, 
    0.3
  );

  // 0.75. GLOBAL 3D BACKGROUND SCROLL ANIMATION
  setTimeout(() => {
    if (window.threeMandala && window.threeMainGroup) {
      // Rotate the knot as you scroll
      gsap.to(window.threeMandala.rotation, {
        x: Math.PI,
        y: Math.PI * 1.5,
        ease: "none",
        scrollTrigger: {
          trigger: document.body,
          start: "top top",
          end: "bottom bottom",
          scrub: 1
        }
      });
      
      // Drift the whole scene upwards to simulate falling/scrolling deep
      gsap.to(window.threeMainGroup.position, {
        y: 4,
        ease: "none",
        scrollTrigger: {
          trigger: document.body,
          start: "top top",
          end: "bottom bottom",
          scrub: 1.5
        }
      });
    }
  }, 500);

  // 1. MOBILE DRAWER NAVIGATION
  const mobileToggle = document.getElementById('mobile-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const drawerLinks = document.querySelectorAll('.drawer-link');
  
  if (mobileToggle && mobileDrawer) {
    const toggleMenu = () => {
      mobileToggle.classList.toggle('active');
      mobileDrawer.classList.toggle('active');
      
      // Prevent body scrolling when drawer is open
      if (mobileDrawer.classList.contains('active')) {
        document.body.style.overflow = 'hidden';
      } else {
        document.body.style.overflow = 'auto';
      }
    };

    mobileToggle.addEventListener('click', toggleMenu);

    // Close drawer when a link is clicked
    drawerLinks.forEach(link => {
      link.addEventListener('click', () => {
        mobileToggle.classList.remove('active');
        mobileDrawer.classList.remove('active');
        document.body.style.overflow = 'auto';
      });
    });
  }

  // 2. SCROLLED NAVBAR STYLING
  const navbar = document.getElementById('navbar');
  const handleScroll = () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  };
  
  window.addEventListener('scroll', handleScroll);
  handleScroll(); // Trigger immediately in case page was reloaded down-scroll

  // 3. STATS COUNT-UP TICKER ANIMATION
  const statCards = document.querySelectorAll('.stat-card');
  const statValues = document.querySelectorAll('.stat-value');
  let statsAnimated = false;

  const animateStats = () => {
    statValues.forEach(valueField => {
      const target = parseInt(valueField.getAttribute('data-target'), 10);
      const isPercentage = valueField.innerText.includes('%') || valueField.getAttribute('data-target') === '100';
      const isRupees = valueField.getAttribute('data-target') === '200'; // average cost
      
      let current = 0;
      const duration = 2000; // 2 seconds
      const startTime = performance.now();

      const updateCounter = (currentTime) => {
        const elapsedTime = currentTime - startTime;
        const progress = Math.min(elapsedTime / duration, 1);
        
        // Ease-out quad curve
        const easeProgress = progress * (2 - progress);
        current = Math.floor(easeProgress * target);

        // Format label output
        if (isRupees) {
          valueField.innerHTML = `&#8377;${current}`;
        } else if (isPercentage) {
          valueField.innerText = `${current}%`;
        } else {
          valueField.innerText = current;
        }

        if (progress < 1) {
          requestAnimationFrame(updateCounter);
        } else {
          // Confirm final value is exactly target
          if (isRupees) {
            valueField.innerHTML = `&#8377;${target}`;
          } else if (isPercentage) {
            valueField.innerText = `${target}%`;
          } else {
            valueField.innerText = target;
          }
        }
      };

      requestAnimationFrame(updateCounter);
    });
  };

  // 4. SCROLL REVEAL OBSERVER
  const scrollElements = document.querySelectorAll('.scroll-reveal');
  
  const elementObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('reveal-active');
        observer.unobserve(entry.target); // Reveal only once
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px' // Trigger slightly before element fits viewport
  });

  scrollElements.forEach(el => elementObserver.observe(el));

  // 5. OBSERVER FOR RUNNING STATS COUNTUP
  const statsSection = document.querySelector('.stats-section');
  if (statsSection) {
    const statsObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !statsAnimated) {
          animateStats();
          statsAnimated = true;
          statsObserver.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.3
    });
    
    statsObserver.observe(statsSection);
  }

  // 6. SMOOTH ANCHOR LINK NAVIGATION WITH HEADER OFFSET
  const anchorLinks = document.querySelectorAll('a[href^="#"]');
  anchorLinks.forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;

      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        e.preventDefault();
        
        const navbarHeight = navbar ? navbar.offsetHeight : 0;
        const targetPosition = targetElement.getBoundingClientRect().top + window.scrollY - navbarHeight;

        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });
      }
    });
  });

  // 7. RESERVATION FORM SUBMISSION HANDLER
  const resForm = document.getElementById('reservation-form');
  const resSuccess = document.getElementById('reservation-success');
  if (resForm && resSuccess) {
    resForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      // Smooth fade-out/fade-in transitions
      resForm.style.opacity = '0';
      setTimeout(() => {
        resForm.style.display = 'none';
        resSuccess.style.display = 'flex';
      }, 400);
    });
  }
});
