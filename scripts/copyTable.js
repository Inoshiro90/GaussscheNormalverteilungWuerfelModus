function copyTable() {
	const table = document.querySelector('table');
	let text = '';

	for (let row of table.rows) {
		const cells = Array.from(row.cells).map((c) => c.innerText);
		text += cells.join('\t') + '\n';
	}

	navigator.clipboard.writeText(text);
}
