function updateDropdown() {
	const select = meanSelect;
	const cats = getCategories();
	const oldIndex = select.selectedIndex;

	select.innerHTML = '';
	cats.forEach((c, i) => {
		const opt = document.createElement('option');
		opt.value = i;
		opt.textContent = c;
		select.appendChild(opt);
	});

	select.selectedIndex =
		oldIndex >= 0 && oldIndex < cats.length ? oldIndex : Math.floor(cats.length / 2);
}

categories.addEventListener('change', updateDropdown);
updateDropdown();
