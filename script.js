const toast = document.querySelector('.toast');
const loadingScreen = document.querySelector('#loading-screen');
const loadingProgress = document.querySelector('#loading-progress');
const progressBar = document.querySelector('.loading-line');
let toastTimer;

async function bootApp() {
  const imageTasks = [...document.images].map((image) => {
    if (image.complete) return Promise.resolve();
    return new Promise((resolve) => {
      image.addEventListener('load', resolve, { once: true });
      image.addEventListener('error', resolve, { once: true });
    });
  });
  const fontTask = document.fonts?.ready || Promise.resolve();
  const domTask = document.readyState === 'complete'
    ? Promise.resolve()
    : new Promise((resolve) => window.addEventListener('load', resolve, { once: true }));
  const tasks = [domTask, fontTask, ...imageTasks];
  let finished = 0;
  const updateProgress = () => {
    finished += 1;
    const value = Math.min(100, Math.round(8 + (finished / tasks.length) * 92));
    loadingProgress.style.width = `${value}%`;
    progressBar.setAttribute('aria-valuenow', String(value));
  };
  tasks.forEach((task) => task.then(updateProgress));
  await Promise.all(tasks);
  loadingProgress.style.width = '100%';
  progressBar.setAttribute('aria-valuenow', '100');
  await new Promise((resolve) => setTimeout(resolve, 280));
  document.body.classList.remove('is-loading');
  document.body.classList.add('is-loaded');
  loadingScreen.setAttribute('aria-hidden', 'true');
}

bootApp();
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
