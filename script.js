const toast = document.querySelector('.toast');
let toastTimer;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
}

document.querySelectorAll('[data-toast]').forEach((button) => {
  button.addEventListener('click', () => showToast(button.dataset.toast));
});

document.querySelectorAll('.audience-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.audience-tab').forEach((item) => {
      item.classList.remove('active');
      item.setAttribute('aria-selected', 'false');
    });
    tab.classList.add('active');
    tab.setAttribute('aria-selected', 'true');
    showToast(tab.dataset.audience === 'parents' ? 'Материалы для родителей' : 'Материалы для логопедов');
  });
});

document.querySelectorAll('.category-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.category-tab').forEach((item) => item.classList.remove('selected'));
    tab.classList.add('selected');
    const category = tab.dataset.category;
    document.querySelectorAll('.library-card').forEach((card) => {
      card.hidden = category !== 'all' && card.dataset.category !== category;
    });
  });
});

document.querySelectorAll('.bottom-link').forEach((link) => {
  link.addEventListener('click', () => {
    document.querySelectorAll('.bottom-link').forEach((item) => item.classList.remove('active'));
    link.classList.add('active');
  });
});
