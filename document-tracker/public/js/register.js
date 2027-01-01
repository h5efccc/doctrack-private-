fillDepartments($('select[name=dept]'));

$('#form').onsubmit = async (event) => {
  event.preventDefault();
  const result = await api('register', Object.fromEntries(new FormData(event.target)));
  if (result.error) return showError(result.error);
  alert('Account created. You can now log in.');
  location.href = 'index.html';
};
