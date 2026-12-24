const toast = document.querySelector('.toast');
let toastTimer;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}

document.querySelectorAll('[data-toast]').forEach((button) => {
  button.addEventListener('click', () => showToast(button.dataset.toast));
});

document.querySelectorAll('.save-button').forEach((button) => {
  button.addEventListener('click', () => {
    const saved = button.classList.toggle('saved');
    button.textContent = saved ? '♥' : '♡';
    showToast(saved ? 'Материал сохранён в избранное' : 'Материал убран из избранного');
  });
});

document.querySelectorAll('.category-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.category-tab').forEach((item) => {
      item.classList.remove('selected');
      item.setAttribute('aria-selected', 'false');
    });
    tab.classList.add('selected');
    tab.setAttribute('aria-selected', 'true');
    const category = tab.dataset.category;
    document.querySelectorAll('.material-card').forEach((card) => {
      card.hidden = category !== 'Все' && card.dataset.category !== category;
    });
  });
});
