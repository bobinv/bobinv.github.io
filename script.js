const menu = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.main-nav');

menu.hidden = false;

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  navigation.classList.toggle('is-open', open);
}

menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') === 'false'));
navigation.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});

const heroSlideshow = document.querySelector('[data-hero-slideshow]');
const heroSlides = [...heroSlideshow.querySelectorAll('[data-hero-slide]')];
const heroCaption = heroSlideshow.querySelector('[data-hero-caption]');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let visibleSlide = 0;
let requestedSlide = 0;
let slideshowTimer;
let pointerInside = false;
let slideshowHasFocus = false;
let finishHeroFade;

function showHeroImage(nextSlide) {
  finishHeroFade?.();
  const previousSlide = heroSlides[visibleSlide];
  nextSlide.hidden = false;
  if (typeof nextSlide.animate !== 'function') {
    previousSlide.hidden = true;
    return;
  }

  previousSlide.setAttribute('aria-hidden', 'true');
  nextSlide.classList.add('is-fading-in');
  const fade = nextSlide.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 650, easing: 'ease-in-out' });
  finishHeroFade = () => {
    previousSlide.hidden = true;
    previousSlide.removeAttribute('aria-hidden');
    nextSlide.classList.remove('is-fading-in');
    fade.onfinish = null;
    fade.cancel();
    finishHeroFade = undefined;
  };
  fade.onfinish = finishHeroFade;
}

async function advanceHeroSlideshow() {
  const index = (requestedSlide + 1) % heroSlides.length;
  const nextSlide = heroSlides[index];
  const timer = slideshowTimer;
  requestedSlide = index;

  try {
    await nextSlide.decode();
  } catch {
    return;
  }
  if (timer !== slideshowTimer || index !== requestedSlide || index === visibleSlide) return;

  showHeroImage(nextSlide);
  visibleSlide = index;
  heroCaption.textContent = nextSlide.dataset.heroSlide;
}

function scheduleHeroSlideshow() {
  window.clearInterval(slideshowTimer);
  slideshowTimer = undefined;
  requestedSlide = visibleSlide;
  if (!pointerInside && !slideshowHasFocus && !document.hidden && !reducedMotion.matches) {
    slideshowTimer = window.setInterval(advanceHeroSlideshow, 4000);
  }
}

heroSlideshow.addEventListener('pointerenter', (event) => {
  if (event.pointerType === 'mouse') {
    pointerInside = true;
    scheduleHeroSlideshow();
  }
});
heroSlideshow.addEventListener('pointerleave', (event) => {
  if (event.pointerType === 'mouse') {
    pointerInside = false;
    scheduleHeroSlideshow();
  }
});
heroSlideshow.addEventListener('focus', () => {
  slideshowHasFocus = true;
  scheduleHeroSlideshow();
});
heroSlideshow.addEventListener('blur', () => {
  slideshowHasFocus = false;
  scheduleHeroSlideshow();
});
document.addEventListener('visibilitychange', scheduleHeroSlideshow);
reducedMotion.addEventListener?.('change', (event) => {
  if (event.matches) finishHeroFade?.();
  scheduleHeroSlideshow();
});
scheduleHeroSlideshow();

const gallery = document.querySelector('#project-gallery');
const galleryTitle = gallery.querySelector('#gallery-title');
const galleryImage = gallery.querySelector('.gallery-image');
const galleryCount = gallery.querySelector('.gallery-count');
const galleryPrevious = gallery.querySelector('[data-gallery-previous]');
const galleryNext = gallery.querySelector('[data-gallery-next]');
const galleryClose = gallery.querySelector('[data-gallery-close]');
let activeProject;
let photoIndex = 0;

function showPhoto() {
  const { key, title, photos } = activeProject;
  galleryImage.alt = `${title} project, photo ${photoIndex + 1}`;
  galleryImage.src = `assets/projects/${key}-${photos[photoIndex]}.webp`;
  galleryCount.textContent = `${photoIndex + 1} of ${photos.length}`;
  galleryPrevious.disabled = photoIndex === 0;
  galleryNext.disabled = photoIndex === photos.length - 1;
}

function movePhoto(change) {
  photoIndex = Math.max(0, Math.min(activeProject.photos.length - 1, photoIndex + change));
  showPhoto();
}

for (const link of document.querySelectorAll('[data-project]')) {
  link.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || typeof gallery.showModal !== 'function') return;
    event.preventDefault();
    activeProject = { key: link.dataset.project, title: link.dataset.title, photos: link.dataset.photos.split(' ') };
    galleryTitle.textContent = activeProject.title;
    photoIndex = 0;
    showPhoto();
    gallery.showModal();
    galleryClose.focus();
  });
}

galleryClose.addEventListener('click', () => gallery.close());
galleryPrevious.addEventListener('click', () => movePhoto(-1));
galleryNext.addEventListener('click', () => movePhoto(1));
gallery.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft') movePhoto(-1);
  if (event.key === 'ArrowRight') movePhoto(1);
});

const form = document.querySelector('#enquiry-form');
const status = document.querySelector('#form-status');
const manualCopy = document.querySelector('#manual-copy');
form.hidden = false;

function showStatus(message) {
  status.textContent = message;
  status.hidden = false;
}

function showManualCopy(enquiry, message) {
  manualCopy.value = enquiry;
  manualCopy.hidden = false;
  showStatus(message);
  manualCopy.focus();
  manualCopy.select();
}

form.addEventListener('input', (event) => {
  event.target.setCustomValidity('');
  status.hidden = true;
  manualCopy.hidden = true;
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const fields = new FormData(form);
  const customer = fields.get('customer').trim();
  const phone = fields.get('phone').trim();
  const location = fields.get('location').trim();
  const details = fields.get('details').trim();
  form.elements.customer.setCustomValidity(customer ? '' : 'Enter your name.');
  form.elements.location.setCustomValidity(location ? '' : 'Enter the suburb or town.');
  form.elements.details.setCustomValidity(details ? '' : 'Enter your project details.');
  if (!form.reportValidity()) return;

  const subject = 'Project enquiry to VicStruct Engineering';
  const enquiry = [
    `Name: ${customer}`,
    `Project type: ${fields.get('type')}`,
    `Site suburb or town: ${location}`,
    ...(phone ? [`Phone: ${phone}`] : []),
    '',
    'Project details',
    details,
  ].join('\r\n');

  if (event.submitter?.value === 'copy') {
    try {
      await navigator.clipboard.writeText(enquiry);
      manualCopy.hidden = true;
      showStatus('Enquiry copied.');
    } catch {
      showManualCopy(enquiry, 'Select and copy the enquiry below.');
    }
    return;
  }

  const recipient = document.querySelector('.contact-details a[href^="mailto:"]').href;
  const draft = `${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(enquiry)}`;
  if (draft.length > 1950) {
    showManualCopy(enquiry, 'Copy this enquiry into a new email to Admin@vicstruct.com.au.');
    return;
  }
  showStatus('Email draft requested. You can also copy your enquiry.');
  window.location.href = draft;
});
