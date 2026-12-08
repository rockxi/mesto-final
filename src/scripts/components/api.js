const config = {
  baseUrl: 'https://mesto.nomoreparties.co/v1',
  headers: { 'Content-Type': 'application/json' },
};

export function configureApi({ cohort, token }) {
  config.cohort = encodeURIComponent(cohort);
  config.headers.authorization = token;
}

async function getResponseData(response) {
  if (!response.ok) throw new Error(`Сервер вернул ошибку ${response.status}.`);
  return response.status === 204 ? null : response.json();
}

function request(path, method = 'GET', payload) {
  return fetch(`${config.baseUrl}/${config.cohort}${path}`, {
    method,
    headers: config.headers,
    body: payload === undefined ? undefined : JSON.stringify(payload),
  }).then(getResponseData);
}

export const getUserInfo = () => request('/users/me');
export const getCardList = () => request('/cards');
export const setUserInfo = ({ name, about }) => request('/users/me', 'PATCH', { name, about });
export const updateAvatar = ({ avatar }) => request('/users/me/avatar', 'PATCH', { avatar });
export const addCard = ({ name, link }) => request('/cards', 'POST', { name, link });
export const deleteCard = (cardId) => request(`/cards/${encodeURIComponent(cardId)}`, 'DELETE');
export const changeLikeCardStatus = (cardId, isLiked) =>
  request(`/cards/likes/${encodeURIComponent(cardId)}`, isLiked ? 'DELETE' : 'PUT');
