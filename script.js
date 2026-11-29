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
