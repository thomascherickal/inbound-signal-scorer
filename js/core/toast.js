/* ════ TOAST NOTIFICATIONS ════ */
function showToast(text, duration = 4000) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<span>✨</span> <div>${text}</div>`;
  document.getElementById('toast-wrap').appendChild(toast);

  setTimeout(() => {
    toast.classList.add('out');
    setTimeout(() => toast.remove(), 300);
  }, duration);
}
