(function () {
  'use strict';

  var widget = document.getElementById('quick-quote-widget');
  var quickForm = document.getElementById('quick-contact-form');
  var modal = document.querySelector('.form-1[role="dialog"]');
  var mainForm = document.getElementById('wf-form-Caisse-Form');

  if (!widget || !quickForm || !modal || !mainForm) return;

  function copyValue(sourceName, targetName) {
    var source = quickForm.elements[sourceName];
    var target = mainForm.elements[targetName];
    if (!source || !target) return;
    target.value = source.value.trim();
    target.dispatchEvent(new Event('input', { bubbles: true }));
    target.dispatchEvent(new Event('change', { bubbles: true }));
  }

  document.querySelectorAll('.button-1 a[data-w-id]').forEach(function (button) {
    button.addEventListener('click', function (event) {
      event.preventDefault();
      modal.style.display = 'flex';
      document.body.style.overflow = 'hidden';
    });
  });

  quickForm.addEventListener('submit', function (event) {
    event.preventDefault();
    if (!quickForm.reportValidity()) return;

    copyValue('quick_email', 'mail');
    copyValue('quick_phone', 'telephone');
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
  });

  var closeWidget = widget.querySelector('[data-quick-widget-close]');
  if (closeWidget) {
    closeWidget.addEventListener('click', function () {
      widget.hidden = true;
    });
  }

  var closeModal = document.getElementById('fermer-formulaire');
  if (closeModal) {
    closeModal.addEventListener('click', function () {
      document.body.style.overflow = '';
    });
  }

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && modal.style.display === 'flex') {
      modal.style.display = 'none';
      document.body.style.overflow = '';
    }
  });
})();
