import {
  configureApi, getUserInfo, getCardList, setUserInfo, updateAvatar, addCard, deleteCard, changeLikeCardStatus,
} from './components/api.js';
import { createCard } from './components/card.js';
import { openModalWindow, closeModalWindow, enableModals } from './components/modal.js';
import { clearValidation, enableValidation } from './components/validation.js';
import { getCardInfo, getUserStats, getCardStats } from './components/stats.js';

const validationSettings = {
  formSelector: '.popup__form',
  inputSelector: '.popup__input',
  submitButtonSelector: '.popup__button',
  inputErrorClass: 'popup__input_invalid',
  inactiveButtonClass: 'popup__button_disabled',
  errorSuffix: '-error',
};
const profile = document.querySelector('.profile');
const profileTitle = profile.querySelector('.profile__title');
const profileDescription = profile.querySelector('.profile__description');
const profileAvatar = profile.querySelector('.profile__image');
const profileEdit = profile.querySelector('.profile__edit-button');
const profileAdd = profile.querySelector('.profile__add-button');
const places = document.querySelector('.places__list');
const status = document.querySelector('.app-status');
const connection = document.querySelector('.connection');
const connectionForm = connection.querySelector('.connection__form');
const connectButton = connectionForm.querySelector('button');
const logo = document.querySelector('.header__stats');
const cardTemplate = document.querySelector('#card-template');

const editPopup = document.querySelector('.popup_type_edit');
const avatarPopup = document.querySelector('.popup_type_avatar');
const newCardPopup = document.querySelector('.popup_type_new-card');
const removePopup = document.querySelector('.popup_type_remove-card');
const imagePopup = document.querySelector('.popup_type_image');
const infoPopup = document.querySelector('.popup_type_info');
const editForm = editPopup.querySelector('form');
const avatarForm = avatarPopup.querySelector('form');
const newCardForm = newCardPopup.querySelector('form');
const removeForm = removePopup.querySelector('form');
const popupImage = imagePopup.querySelector('.popup__image');
const imageCaption = imagePopup.querySelector('.popup__caption');
const infoTitle = infoPopup.querySelector('.popup__title');
const statsTabs = infoPopup.querySelector('.popup__stats-tabs');
const statsButtons = statsTabs.querySelectorAll('button');
const statsList = infoPopup.querySelector('.popup__stats-list');
const statsSubtitle = infoPopup.querySelector('.popup__stats-subtitle');
const statsPreviews = infoPopup.querySelector('.popup__stats-previews');
const definitionTemplate = document.querySelector('#popup-info-definition-template');
const previewTemplate = document.querySelector('#popup-info-user-preview-template');
let userId;
let removal;
let statsCards = [];
let infoRequest = 0;

function describeError(error) {
  return error instanceof TypeError ? 'Проверьте подключение к интернету.' : error.message;
}

function reportError(context, error) {
  status.textContent = `${context}. ${describeError(error)}`;
}

function renderProfile(user) {
  profileTitle.textContent = user.name;
  profileDescription.textContent = user.about;
  const avatar = parseImageUrl(user.avatar);
  profileAvatar.style.backgroundImage = avatar ? `url("${avatar}")` : '';
}

function parseImageUrl(value) {
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

function showImage({ link, name }) {
  popupImage.src = link;
  popupImage.alt = name;
  imageCaption.textContent = name;
  openModalWindow(imagePopup);
}

function showRemoval(cardId, card) {
  if (removeForm.getAttribute('aria-busy') === 'true') return;
  removal = { cardId, card };
  prepareForm(removeForm);
  openModalWindow(removePopup);
}

function renderInfo({ details, subtitle, previews }) {
  statsList.replaceChildren();
  statsPreviews.replaceChildren();
  statsSubtitle.textContent = subtitle;
  details.forEach(([term, value]) => {
    const row = definitionTemplate.content.firstElementChild.cloneNode(true);
    row.querySelector('dt').textContent = term;
    row.querySelector('dd').textContent = value;
    statsList.append(row);
  });
  (previews.length ? previews : ['Пока нет']).forEach((name) => {
    const item = previewTemplate.content.firstElementChild.cloneNode(true);
    item.textContent = name;
    statsPreviews.append(item);
  });
}

function showStatsTab(tab) {
  const showUsers = tab === 'users';
  infoTitle.textContent = showUsers ? 'Статистика пользователей' : 'Статистика карточек';
  statsButtons.forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.stats === tab));
  });
  renderInfo(showUsers ? getUserStats(statsCards) : getCardStats(statsCards));
}

async function showInfo(cardId) {
  const request = ++infoRequest;
  statsTabs.hidden = true;
  statsList.replaceChildren();
  statsPreviews.replaceChildren();
  statsSubtitle.textContent = 'Загрузка…';
  infoTitle.textContent = cardId ? 'Информация о карточке' : 'Статистика пользователей';
  openModalWindow(infoPopup);
  try {
    const cards = await getCardList();
    if (request !== infoRequest || !infoPopup.open) return;
    if (cardId) {
      const card = cards.find(({ _id }) => _id === cardId);
      if (!card) throw new Error('Карточка больше недоступна.');
      renderInfo(getCardInfo(card));
    } else {
      statsCards = cards;
      statsTabs.hidden = false;
      showStatsTab('users');
    }
  } catch (error) {
    if (request === infoRequest && infoPopup.open) {
      statsSubtitle.textContent = `Не удалось загрузить статистику. ${describeError(error)}`;
    }
  }
}

function renderCard(data) {
  return createCard(data, userId, cardTemplate, {
    openImage: showImage,
    showInfo,
    confirmRemoval: showRemoval,
    changeLike: (id, liked) => {
      status.textContent = '';
      return changeLikeCardStatus(id, liked);
    },
    reportError,
  });
}

function prepareForm(form, populate = () => form.reset()) {
  populate();
  form.querySelector('.popup__request-error').textContent = '';
  if (form.matches(validationSettings.formSelector)) clearValidation(form, validationSettings);
}

function bindSubmit(form, popup, pendingText, submit) {
  const button = form.querySelector('.popup__button');
  const errorOutput = form.querySelector('.popup__request-error');
  const inputs = form.querySelectorAll('input');
  const normalText = button.textContent;
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (button.disabled || !form.checkValidity()) return;
    const values = Object.fromEntries(new FormData(form));
    button.disabled = true;
    button.textContent = pendingText;
    errorOutput.textContent = '';
    form.setAttribute('aria-busy', 'true');
    inputs.forEach((input) => { input.readOnly = true; });
    try {
      await submit(values);
      closeModalWindow(popup);
    } catch (error) {
      errorOutput.textContent = `Не удалось выполнить действие. ${describeError(error)}`;
    } finally {
      inputs.forEach((input) => { input.readOnly = false; });
      form.removeAttribute('aria-busy');
      button.disabled = false;
      button.textContent = normalText;
    }
  });
}

async function connect(credentials) {
  configureApi(credentials);
  status.textContent = 'Загрузка Mesto…';
  connectButton.disabled = true;
  try {
    const [user, cards] = await Promise.all([getUserInfo(), getCardList()]);
    userId = user._id;
    const fragment = document.createDocumentFragment();
    cards.forEach((data) => fragment.append(renderCard(data)));
    renderProfile(user);
    places.replaceChildren(fragment);
    profile.hidden = false;
    connection.hidden = true;
    logo.disabled = false;
    status.textContent = '';
    connectionForm.reset();
  } catch (error) {
    reportError('Не удалось подключиться', error);
  } finally {
    connectButton.disabled = false;
  }
}

function bindFormOpener(button, popup, form, populate) {
  button.addEventListener('click', () => {
    if (form.getAttribute('aria-busy') === 'true') return;
    prepareForm(form, populate);
    openModalWindow(popup);
  });
}

enableModals(document.querySelectorAll('.popup'));
enableValidation(validationSettings);
bindFormOpener(profileEdit, editPopup, editForm, () => {
  editForm.elements.namedItem('name').value = profileTitle.textContent;
  editForm.elements.namedItem('about').value = profileDescription.textContent;
});
bindFormOpener(profileAvatar, avatarPopup, avatarForm);
bindFormOpener(profileAdd, newCardPopup, newCardForm);
bindSubmit(editForm, editPopup, 'Сохранение…', async (values) => renderProfile(await setUserInfo(values)));
bindSubmit(avatarForm, avatarPopup, 'Сохранение…', async (values) => renderProfile(await updateAvatar(values)));
bindSubmit(newCardForm, newCardPopup, 'Создание…', async (values) => places.prepend(renderCard(await addCard(values))));
bindSubmit(removeForm, removePopup, 'Удаление…', async () => {
  if (!removal) return;
  const { cardId, card } = removal;
  await deleteCard(cardId);
  card.remove();
  removal = null;
});
logo.addEventListener('click', () => showInfo());
statsButtons.forEach((button) => button.addEventListener('click', () => showStatsTab(button.dataset.stats)));
connectionForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const { cohort, token } = Object.fromEntries(new FormData(connectionForm));
  if (token.trim()) void connect({ cohort, token: token.trim() });
  else status.textContent = 'Введите личный токен.';
});
connection.hidden = false;
