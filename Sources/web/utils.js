// EDITING
const editElement = (element) => {
  return new Promise((resolve) => {
    const text = element.textContent;
    element.innerHTML = `<input type="text" class="prompt-input" value="${text}">`;
    const input = element.querySelector('input');
    input.focus();
    input.select();

    const finishEdit = (e, value) => {
      e.preventDefault();
      e.stopPropagation();
      element.textContent = value ?? text;
      input.removeEventListener('keydown', onKey);
      resolve(value ?? null);
    };

    const onKey = (e) => {
      if (e.key === 'Enter') finishEdit(e, input.value);
      else if (e.key === 'Escape') finishEdit(e, null);
    };

    input.addEventListener('keydown', onKey);
  });
};
