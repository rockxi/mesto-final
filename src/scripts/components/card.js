function updateLikes({ likes }, userId, button, count) {
  const isLiked = likes.some(({ _id }) => _id === userId);
  button.classList.toggle('card__like-button_is-active', isLiked);
  button.setAttribute('aria-pressed', String(isLiked));
  count.textContent = likes.length;
}

export function createCard(cardData, userId, template, handlers) {
  const card = template.content.firstElementChild.cloneNode(true);
  const image = card.querySelector('.card__image');
  const deleteButton = card.querySelector('.card__delete-button');
  const likeButton = card.querySelector('.card__like-button');
  const likeCount = card.querySelector('.card__like-count');

  card.querySelector('.card__title').textContent = cardData.name;
  image.src = cardData.link;
  image.alt = cardData.name;
  card.querySelector('.card__open-button').addEventListener('click', () => handlers.openImage(cardData));
  card.querySelector('.card__control-button_type_info').addEventListener('click', () => handlers.showInfo(cardData._id));

  if (cardData.owner._id === userId) {
    deleteButton.addEventListener('click', () => handlers.confirmRemoval(cardData._id, card));
  } else {
    deleteButton.remove();
  }

  updateLikes(cardData, userId, likeButton, likeCount);
  likeButton.addEventListener('click', async () => {
    likeButton.disabled = true;
    try {
      const updatedCard = await handlers.changeLike(cardData._id, likeButton.getAttribute('aria-pressed') === 'true');
      updateLikes(updatedCard, userId, likeButton, likeCount);
    } catch (error) {
      handlers.reportError('Не удалось изменить лайк', error);
    } finally {
      likeButton.disabled = false;
    }
  });

  return card;
}
