// Before / after toggle and numbered tooltips for the sign-in comparison
document.querySelectorAll('.si').forEach(function (demo) {
  const toggles = demo.querySelectorAll('.si-toggle button');
  const marks = demo.querySelectorAll('.si-mark');

  // Open one tooltip at most; pass nothing to close them all
  function show(open) {
    marks.forEach(function (mark) {
      mark.setAttribute('aria-expanded', String(mark === open));
      document.getElementById(mark.getAttribute('aria-controls')).hidden = mark !== open;
    });
  }

  // On phones the notes are listed under the image, so the numbers are not buttons there
  const phone = window.matchMedia('(max-width: 767px)');
  // Note 1 of the current view starts open
  function showFirst() {
    show(phone.matches ? null : demo.querySelector('.si-spots.si-' + demo.dataset.view + ' .si-mark'));
  }
  function setMarks() {
    marks.forEach(function (mark) { mark.disabled = phone.matches; });
    showFirst();
  }
  setMarks();
  phone.addEventListener('change', setMarks);

  toggles.forEach(function (button) {
    button.addEventListener('click', function () {
      demo.dataset.view = button.dataset.view;
      showFirst();
      toggles.forEach(function (b) { b.setAttribute('aria-pressed', String(b === button)); });
    });
  });

  marks.forEach(function (mark) {
    mark.addEventListener('click', function () {
      show(mark.getAttribute('aria-expanded') === 'true' ? null : mark);
    });
  });

  document.addEventListener('click', function (e) {
    if (e.target.closest('.si-stage') && !e.target.closest('.si-mark, .si-tip')) show();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') show();
  });
});
