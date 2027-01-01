$('#form').onsubmit = async (event) => {
  event.preventDefault();
  const result = await api('login', Object.fromEntries(new FormData(event.target)));
  if (result.error) return showError(result.error);
  location.href = 'dashboard.html';
};
