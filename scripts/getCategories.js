function getCategories() {
	return categories.value
		.split(',')
		.map((c) => c.trim())
		.filter(Boolean);
}
