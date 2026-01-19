function calculate() {
	const min = parseInt(minValue.value, 10);
	const max = parseInt(maxValue.value, 10);
	const categories = getCategories();
	const meanIndex = parseInt(meanSelect.value, 10);

	if (categories.length === 0 || isNaN(meanIndex)) return;

	const totalSlots = max - min + 1;
	const sigma = totalSlots / 6;

	// Mittelpunkt der gewählten Kategorie
	const mean = min + (meanIndex + 0.5) * (totalSlots / categories.length);

	// Schritt 1: Wahrscheinlichkeiten pro Kategorie
	let probs = [];
	let totalProb = 0;

	for (let i = 0; i < categories.length; i++) {
		const a = (i / categories.length) * totalSlots + min;
		const b = ((i + 1) / categories.length) * totalSlots + min;

		const p = normalCDF(b, mean, sigma) - normalCDF(a, mean, sigma);

		probs.push(p);
		totalProb += p;
	}

	// Schritt 2: Normieren
	probs = probs.map((p) => p / totalProb);
	totalProb = 1;

	// Schritt 3: Slots berechnen
	const rawSlots = probs.map((p) => p * totalSlots);
	let slots = rawSlots.map((p) => Math.max(1, Math.floor(p)));

	let used = slots.reduce((a, b) => a + b, 0);
	let diff = used - totalSlots;

	if (diff > 0) {
		const order = rawSlots
			.map((v, i) => ({v, i}))
			.sort((a, b) => b.v - a.v)
			.map((o) => o.i);

		for (let idx of order) {
			if (diff === 0) break;
			if (slots[idx] > 1) {
				slots[idx]--;
				diff--;
			}
		}
	}

	if (diff < 0) {
		const order = rawSlots
			.map((v, i) => ({v, i}))
			.sort((a, b) => b.v - a.v)
			.map((o) => o.i);

		diff = Math.abs(diff);

		for (let idx of order) {
			if (diff === 0) break;
			slots[idx]++;
			diff--;
		}
	}

	// Schritt 4: Zahlenbereiche vergeben
	let current = min;
	let results = [];

	for (let i = 0; i < categories.length; i++) {
		const count = slots[i];
		const from = current;
		const to = count > 0 ? current + count - 1 : current - 1;

		results.push({
			name: categories[i],
			from: from,
			to: to,
			slots: count,
			percent: (probs[i] * 100).toFixed(2),
		});

		current = to + 1;
	}

	// Ausgabe
	const jsonObject = {};
	results.forEach((r, i) => {
		jsonObject[i + 1] = r;
	});

	jsonOutput.value = JSON.stringify(jsonObject, null, 2);
	
	// Formatierung anpassen
	jsonOutput.value = jsonOutput.value.replace(/"([^"]+)":/g, '$1:');
	const regex = /"(-?[0-9]+\.{0,1}[0-9]*)"/g;
	jsonOutput.value = jsonOutput.value.replace(regex, '$1');

	const tbody = tableBody;
	tbody.innerHTML = '';
	results.forEach((r) => {
		const tr = tbody.insertRow();
		tr.insertCell().textContent = r.name;
		tr.insertCell().textContent = r.from;
		tr.insertCell().textContent = r.to;
		tr.insertCell().textContent = r.slots;
		tr.insertCell().textContent = r.percent.replace('.', ',');
	});
}
