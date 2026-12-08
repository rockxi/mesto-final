const dateFormatter = new Intl.DateTimeFormat('ru-RU', {
  year: 'numeric', month: 'long', day: 'numeric',
});

function formatDate(value) {
  return value ? dateFormatter.format(new Date(value)) : '—';
}

function countUsers(users) {
  const totals = new Map();
  users.forEach(({ _id, name }) => {
    const count = (totals.get(_id)?.count ?? 0) + 1;
    totals.set(_id, { name, count });
  });
  return [...totals.values()].sort((first, second) => second.count - first.count);
}

export function getCardInfo(card) {
  return {
    details: [
      ['Описание:', card.name],
      ['Дата создания:', formatDate(card.createdAt)],
      ['Владелец:', card.owner.name],
      ['Количество лайков:', card.likes.length],
    ],
    subtitle: 'Лайкнули:',
    previews: card.likes.map(({ name }) => name),
  };
}

export function getUserStats(cards) {
  const owners = countUsers(cards.map(({ owner }) => owner));
  const dates = cards.map(({ createdAt }) => createdAt).sort();
  return {
    details: [
      ['Всего карточек:', cards.length],
      ['Первая создана:', formatDate(dates[0])],
      ['Последняя создана:', formatDate(dates.at(-1))],
      ['Всего пользователей:', owners.length],
      ['Максимум карточек от одного:', owners[0]?.count ?? 0],
    ],
    subtitle: 'Все пользователи:',
    previews: owners.map(({ name }) => name),
  };
}

export function getCardStats(cards) {
  const likes = cards.flatMap((card) => card.likes);
  const fans = countUsers(likes);
  const popular = [...cards]
    .filter((card) => card.likes.length > 0)
    .sort((first, second) => second.likes.length - first.likes.length)
    .slice(0, 3);

  return {
    details: [
      ['Всего пользователей:', fans.length],
      ['Всего лайков:', likes.length],
      ['Максимально лайков от одного:', fans[0]?.count ?? 0],
      ['Чемпион лайков:', fans[0]?.name ?? '—'],
    ],
    subtitle: 'Популярные карточки:',
    previews: popular.map(({ name }) => name),
  };
}
