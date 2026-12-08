const initialValues = new WeakMap();

function getErrorElement(form, input, settings) {
  return form.querySelector(`#${CSS.escape(input.id + settings.errorSuffix)}`);
}

function showInputError(form, input, message, settings) {
  getErrorElement(form, input, settings).textContent = message;
  input.classList.add(settings.inputErrorClass);
  input.setAttribute('aria-invalid', 'true');
}

function hideInputError(form, input, settings) {
  getErrorElement(form, input, settings).textContent = '';
  input.classList.remove(settings.inputErrorClass);
  input.removeAttribute('aria-invalid');
}

function checkInputValidity(form, input, settings) {
  input.setCustomValidity('');
  if (input.validity.patternMismatch && input.dataset.patternError) {
    input.setCustomValidity(input.dataset.patternError);
  }
  if (input.validity.valid) hideInputError(form, input, settings);
  else showInputError(form, input, input.validationMessage, settings);
}

function hasInvalidInput(inputs) {
  return inputs.some((input) => !input.validity.valid);
}

function disableSubmitButton(button, settings) {
  button.disabled = true;
  button.classList.add(settings.inactiveButtonClass);
}

function enableSubmitButton(button, settings) {
  button.disabled = false;
  button.classList.remove(settings.inactiveButtonClass);
}

function toggleButtonState(form, inputs, button, settings) {
  const values = initialValues.get(form);
  const changed = inputs.some((input, index) => input.value !== values[index]);
  if (hasInvalidInput(inputs) || !changed || form.getAttribute('aria-busy') === 'true') {
    disableSubmitButton(button, settings);
  } else {
    enableSubmitButton(button, settings);
  }
}

function setEventListeners(form, settings) {
  const inputs = [...form.querySelectorAll(settings.inputSelector)];
  const button = form.querySelector(settings.submitButtonSelector);
  clearValidation(form, settings);
  inputs.forEach((input) => {
    input.addEventListener('input', () => {
      checkInputValidity(form, input, settings);
      toggleButtonState(form, inputs, button, settings);
    });
  });
}

export function clearValidation(form, settings) {
  const inputs = [...form.querySelectorAll(settings.inputSelector)];
  initialValues.set(form, inputs.map((input) => input.value));
  inputs.forEach((input) => {
    input.setCustomValidity('');
    hideInputError(form, input, settings);
  });
  disableSubmitButton(form.querySelector(settings.submitButtonSelector), settings);
}

export function enableValidation(settings) {
  document.querySelectorAll(settings.formSelector).forEach((form) => setEventListeners(form, settings));
}
