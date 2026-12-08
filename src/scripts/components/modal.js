export function openModalWindow(popup) {
  popup.showModal();
}

export function closeModalWindow(popup) {
  popup.close();
}

export function enableModals(popups) {
  popups.forEach((popup) => {
    popup.querySelector('.popup__close').addEventListener('click', () => closeModalWindow(popup));
    popup.addEventListener('click', (event) => {
      if (event.target === popup) closeModalWindow(popup);
    });
  });
}
