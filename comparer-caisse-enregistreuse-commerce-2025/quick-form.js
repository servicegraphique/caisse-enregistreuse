(function () {
  'use strict';

  var widget = document.getElementById('quick-quote-widget');
  var mount = document.getElementById('quick-form-mount');
  var source = document.querySelector('.form-1 .formulaire-tout-2');
  var mainModal = document.querySelector('.form-1[role="dialog"]');
  if (!widget || !mount || !source || !mainModal) return;

  // The compact form is a full, isolated copy of the primary form's content.
  var flow = source.cloneNode(true);
  flow.classList.add('quick-widget-form');
  var form = flow.querySelector('form');
  if (!form) return;
  form.id = 'quick-wf-form';
  form.name = 'Quick Caisse Form';
  form.noValidate = true;
  form.setAttribute('data-ubepro-lead', '1');
  form.removeAttribute('data-form');
  form.removeAttribute('data-wf-page-id');
  form.removeAttribute('data-wf-element-id');

  // Give every cloned control a unique ID and preserve its label association.
  var idMap = {};
  flow.querySelectorAll('[id]').forEach(function (element) {
    var oldId = element.id;
    var newId = 'quick-' + oldId;
    idMap[oldId] = newId;
    element.id = newId;
  });
  flow.querySelectorAll('[for]').forEach(function (label) {
    var oldFor = label.getAttribute('for');
    if (idMap[oldFor]) label.setAttribute('for', idMap[oldFor]);
  });
  flow.querySelectorAll('[data-w-id], [data-wf-page-id], [data-wf-element-id]').forEach(function (element) {
    element.removeAttribute('data-w-id');
    element.removeAttribute('data-wf-page-id');
    element.removeAttribute('data-wf-element-id');
  });

  var steps = Array.prototype.slice.call(form.querySelectorAll('[data-form="step"]'));
  steps.forEach(function (step, index) {
    step.removeAttribute('data-form');
    step.classList.remove('hide');
    step.classList.add('quick-flow-step');
    if (index) step.classList.add('quick-flow-step-hidden');
    step.setAttribute('aria-hidden', index ? 'true' : 'false');
  });

  function replaceNavigation(selector, action) {
    form.querySelectorAll(selector).forEach(function (link) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = link.className;
      button.textContent = link.textContent.trim();
      button.setAttribute('data-quick-action', action);
      link.replaceWith(button);
    });
  }
  replaceNavigation('[data-form="back-btn"]', 'back');
  replaceNavigation('[data-form="next-btn"]', 'next');

  // Isolate the copy from Webflow/Formly's global multistep selectors.
  flow.querySelectorAll('[data-form]').forEach(function (element) {
    element.removeAttribute('data-form');
  });
  flow.querySelectorAll('[data-radio-skip], [data-radio-delay]').forEach(function (element) {
    element.removeAttribute('data-radio-skip');
    element.removeAttribute('data-radio-delay');
  });

  var progress = document.createElement('div');
  progress.className = 'quick-flow-progress';
  progress.innerHTML = '<div class="quick-flow-progress-meta"><span class="quick-flow-step-label"></span><span class="quick-flow-step-count"></span></div><div class="quick-flow-track"><span></span></div>';
  var errorMessage = document.createElement('p');
  errorMessage.className = 'quick-flow-error';
  errorMessage.setAttribute('role', 'alert');
  errorMessage.hidden = true;
  mount.appendChild(progress);
  mount.appendChild(flow);
  mount.insertBefore(errorMessage, flow);

  var progressLabel = progress.querySelector('.quick-flow-step-label');
  var progressCount = progress.querySelector('.quick-flow-step-count');
  var progressFill = progress.querySelector('.quick-flow-track span');
  var currentStep = 0;

  function showStep(index) {
    currentStep = Math.max(0, Math.min(index, steps.length - 1));
    steps.forEach(function (step, stepIndex) {
      var active = stepIndex === currentStep;
      step.classList.toggle('quick-flow-step-hidden', !active);
      step.setAttribute('aria-hidden', active ? 'false' : 'true');
    });
    progressLabel.textContent = 'Votre demande';
    progressCount.textContent = 'Étape ' + (currentStep + 1) + ' / ' + steps.length;
    progressFill.style.width = (((currentStep + 1) / steps.length) * 100) + '%';
    errorMessage.hidden = true;
    errorMessage.textContent = '';
    widget.scrollTop = 0;
  }

  function fail(message) {
    errorMessage.textContent = message;
    errorMessage.hidden = false;
    errorMessage.scrollIntoView({ block: 'nearest' });
    return false;
  }

  function validateStep(step) {
    var groups = Object.create(null);
    step.querySelectorAll('input[type="radio"]').forEach(function (radio) {
      (groups[radio.name] || (groups[radio.name] = [])).push(radio);
    });
    var names = Object.keys(groups);
    for (var i = 0; i < names.length; i++) {
      var group = groups[names[i]];
      if (!group.some(function (radio) { return radio.checked; })) {
        return fail('Veuillez sélectionner une réponse pour continuer.');
      }
    }

    var required = step.querySelectorAll('input[required], select[required], textarea[required]');
    for (var j = 0; j < required.length; j++) {
      var field = required[j];
      if (field.type === 'radio' || field.type === 'hidden') continue;
      if (!field.checkValidity()) {
        field.reportValidity();
        return false;
      }
    }

    var consent = step.querySelector('input[name="consentement"]:checked');
    if (consent && consent.value.toLowerCase() !== 'oui') {
      return fail('Pour transmettre votre demande, veuillez accepter les conditions.');
    }
    return true;
  }

  form.querySelectorAll('[data-quick-action="next"]').forEach(function (button) {
    button.addEventListener('click', function () {
      if (validateStep(steps[currentStep])) showStep(currentStep + 1);
    });
  });
  form.querySelectorAll('[data-quick-action="back"]').forEach(function (button) {
    button.addEventListener('click', function () { showStep(currentStep - 1); });
  });
  var submit = form.querySelector('input[type="submit"]');
  if (submit) {
    submit.addEventListener('click', function (event) {
      if (!validateStep(steps[currentStep])) event.preventDefault();
    });
  }
  showStep(0);

  var closeWidget = widget.querySelector('[data-quick-widget-close]');
  if (closeWidget) closeWidget.addEventListener('click', function () { widget.hidden = true; });
})();
