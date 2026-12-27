(() => {
  const root = document.documentElement;
  const heroTrack = document.querySelector('.hero-track');
  const menuToggle = document.querySelector('.menu-toggle');
  const mobileMenu = document.querySelector('.mobile-menu');
  const bookingModal = document.getElementById('booking-modal');
  const bookingForm = document.getElementById('booking-form');
  const serviceSelect = document.getElementById('booking-service');
  const toast = document.getElementById('toast');
  let toastTimer;
  let scrollTicking = false;

  // Scroll-linked hero transformation: full-screen -> centred, dimmed frame -> black transition.
  function updateHeroProgress() {
    if (!heroTrack) return;
    const rect = heroTrack.getBoundingClientRect();
    const range = Math.max(1, heroTrack.offsetHeight - window.innerHeight);
    const progress = Math.min(1, Math.max(0, -rect.top / range));
    const crownOpacity = Math.max(0, 1 - Math.abs(progress - 0.62) * 3.1);
    root.style.setProperty('--progress', progress.toFixed(4));
    root.style.setProperty('--crown-opacity', crownOpacity.toFixed(3));
    scrollTicking = false;
  }
  function onScroll() {
    if (!scrollTicking) {
      window.requestAnimationFrame(updateHeroProgress);
      scrollTicking = true;
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', updateHeroProgress);
  updateHeroProgress();

  // Reveal sections as they enter the viewport.
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    revealItems.forEach(item => revealObserver.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add('is-visible'));
  }

  // Mobile navigation.
  function closeMenu() {
    mobileMenu?.classList.remove('open');
    mobileMenu?.setAttribute('aria-hidden', 'true');
    menuToggle?.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('modal-open');
  }
  menuToggle?.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('open');
    mobileMenu.setAttribute('aria-hidden', String(!isOpen));
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    document.body.classList.toggle('modal-open', isOpen);
  });
  mobileMenu?.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('show'), 3600);
  }

  function openBooking(service = '') {
    closeMenu();
    if (service && serviceSelect) {
      const option = [...serviceSelect.options].find(item => item.textContent.startsWith(service));
      if (option) serviceSelect.value = option.value;
      else serviceSelect.value = service;
    }
    if (typeof bookingModal.showModal === 'function') {
      bookingModal.showModal();
      document.body.classList.add('modal-open');
    } else {
      showToast('Форма записи доступна в современном браузере. Позвоните: +998 90 777 45 55');
    }
  }
  document.querySelectorAll('[data-booking-open]').forEach(button => {
    button.addEventListener('click', () => openBooking());
  });
  document.querySelectorAll('[data-book-service]').forEach(button => {
    button.addEventListener('click', () => openBooking(button.getAttribute('data-book-service')));
  });
  document.querySelector('.modal-close')?.addEventListener('click', () => bookingModal.close());
  bookingModal?.addEventListener('click', event => {
    if (event.target === bookingModal) bookingModal.close();
  });
  bookingModal?.addEventListener('close', () => document.body.classList.remove('modal-open'));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeMenu();
  });

  // Demo submission prepares an email; it does not silently pretend to send a server request.
  bookingForm?.addEventListener('submit', event => {
    event.preventDefault();
    if (!bookingForm.reportValidity()) return;
    const data = new FormData(bookingForm);
    const name = String(data.get('name') || '').trim();
    const phone = String(data.get('phone') || '').trim();
    const service = String(data.get('service') || 'Не выбрано');
    const date = String(data.get('date') || 'Не указана');
    const time = String(data.get('time') || 'Не указано');
    const message = String(data.get('message') || '—').trim() || '—';
    const subject = encodeURIComponent('Запись в BLACK CROWN — ' + name);
    const body = encodeURIComponent(
      'Здравствуйте! Хочу записаться в BLACK CROWN.\n\n' +
      'Имя: ' + name + '\nТелефон: ' + phone + '\nУслуга: ' + service +
      '\nДата: ' + date + '\nВремя: ' + time + '\nКомментарий: ' + message
    );
    bookingModal.close();
    showToast('Подготавливаем письмо для записи…');
    window.location.href = `mailto:blackcrown.barber@gmail.com?subject=${subject}&body=${body}`;
  });

  // Footer year.
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
