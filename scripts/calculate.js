function calculate() {
	const preset = document.getElementById('sigmaPreset').value;
	const min = parseInt(minValue.value, 10);
	const max = parseInt(maxValue.value, 10);
	const categories = getCategories();
	const meanIndex = parseInt(meanSelect.value, 10);
	const enforceMinOne = minOneCheckbox.checked;

	if (categories.length === 0 || isNaN(meanIndex)) return;

	const totalSlots = max - min + 1;

	let sigmaFactor;

	switch (preset) {
		case 'sehr steil':
			sigmaFactor = 10;
			break;
		case 'steil':
			sigmaFactor = 8;
			break;
		case 'flach':
			sigmaFactor = 4;
			break;
		case 'sehr flach':
			sigmaFactor = 2;
			break;
		case 'normal':
		default:
			sigmaFactor = 6;
	}

	console.log('Sigma Factor:', preset, sigmaFactor);

	const sigma = totalSlots / sigmaFactor;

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
	// if (normalize) {
	// 	probs = probs.map((p) => p / totalProb);
	// 	totalProb = 1;
	// }

	// Schritt 3: Slots berechnen
	const EPS = 1e-6;

	const rawSlots = probs.map((p) => (p < EPS ? 0 : p * totalSlots));
	// const rawSlots = probs.map((p) => p * totalSlots);

	let slots = rawSlots.map((v) => Math.floor(v));

	if (enforceMinOne) {
		slots = slots.map((v) => Math.max(1, v));
	}

	// Differenz ausgleichen (immer!)
	let used = slots.reduce((a, b) => a + b, 0);
	let diff = totalSlots - used;

	// Bruchteile für gerechte Verteilung
	const order = rawSlots
		.map((v, i) => ({
			i,
			frac: v - Math.floor(v),
			raw: v,
		}))
		.filter((o) => enforceMinOne || o.raw >= 1)
		.sort((a, b) => b.frac - a.frac);

	// Slots erhöhen
	let idx = 0;
	while (diff > 0 && order.length > 0) {
		slots[order[idx % order.length].i]++;
		diff--;
		idx++;
	}

	// Slots reduzieren (aber nie unter 1, falls enforceMinOne)
	idx = order.length - 1;
	while (diff < 0 && order.length > 0) {
		const i = order[idx].i;
		if (!enforceMinOne || slots[i] > 1) {
			slots[i]--;
			diff++;
		}
		idx--;
		if (idx < 0) idx = order.length - 1;
	}
	// Schritt 4: Zahlenbereiche vergeben
	let current = min;
	let results = [];

	for (let i = 0; i < categories.length; i++) {
		const count = slots[i];

		if (count === 0) {
			results.push({
				name: categories[i],
				from: null,
				to: null,
				slots: 0,
				percent: (probs[i] * 100).toFixed(2),
			});
			continue;
		}

		const from = current;
		const to = current + count - 1;

		results.push({
			name: categories[i],
			from,
			to,
			slots: count,
			percent: (probs[i] * 100).toFixed(2),
		});

		current = to + 1;
	}
	// Sicherheitscheck: Skala vollständig belegt?
	if (current !== max + 1) {
		console.warn(
			'Skala nicht vollständig belegt:',
			'current =',
			current,
			'expected =',
			max + 1,
		);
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
