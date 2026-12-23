/* ════ TOP BAR AND FLOATING SCORE BUBBLE ════ */
function updateTopBar() {
  document.getElementById('top-composite-score').textContent = getCompositeScore().toFixed(1);
  document.getElementById('top-profile-badge').textContent = state.profile.toUpperCase();
}

function updateFloatingBubble() {
  document.getElementById('bubble-score-num').textContent = getCompositeScore().toFixed(1);
  const bubble = document.getElementById('floating-score-bubble');
  bubble.classList.add('pulse');
  setTimeout(() => bubble.classList.remove('pulse'), 400);
}
