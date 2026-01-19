function copyJSON() {
	const ta = document.getElementById('jsonOutput');
	ta.select();
	document.execCommand('copy');
}
