// function calculate() {
// 	const preset = document.getElementById('sigmaPreset').value;
// 	const min = parseInt(minValue.value, 10);
// 	const max = parseInt(maxValue.value, 10);
// 	const categories = getCategories();
// 	const meanIndex = parseInt(meanSelect.value, 10);
// 	const enforceMinOne = minOneCheckbox.checked;

// 	if (categories.length === 0 || isNaN(meanIndex)) return;

// 	const totalSlots = max - min + 1;

// 	let sigmaFactor;

// 	switch (preset) {
// 		case 'sehr steil':
// 			sigmaFactor = 10;
// 			break;
// 		case 'steil':
// 			sigmaFactor = 8;
// 			break;
// 		case 'flach':
// 			sigmaFactor = 4;
// 			break;
// 		case 'sehr flach':
// 			sigmaFactor = 2;
// 			break;
// 		case 'normal':
// 		default:
// 			sigmaFactor = 6;
// 	}

// 	console.log('Sigma Factor:', preset, sigmaFactor);

// 	const sigma = totalSlots / sigmaFactor;

// 	// Mittelpunkt der gewählten Kategorie
// 	const mean = min + (meanIndex + 0.5) * (totalSlots / categories.length);

// 	// Schritt 1: Wahrscheinlichkeiten pro Kategorie
// 	let probs = [];
// 	let totalProb = 0;

// 	for (let i = 0; i < categories.length; i++) {
// 		const a = (i / categories.length) * totalSlots + min;
// 		const b = ((i + 1) / categories.length) * totalSlots + min;

// 		const p = normalCDF(b, mean, sigma) - normalCDF(a, mean, sigma);

// 		probs.push(p);
// 		totalProb += p;
// 	}

// 	// Schritt 2: Normieren
// 	// if (normalize) {
// 	// 	probs = probs.map((p) => p / totalProb);
// 	// 	totalProb = 1;
// 	// }

// 	// Schritt 3: Slots berechnen (MIT fixem Min-1-Limit)
// 	const MIN_PERCENT = 1; // harte fachliche Grenze

// 	// const rawSlots = probs.map((p) => p * totalSlots);
// 	// === Slots aus Anzeige-Prozenten ableiten ===
// 	const slotTargets = displayPercents.map((p) => (p / 100) * totalSlots);

// 	let slots = new Array(categories.length).fill(0);
// 	let remainders = [];
// 	let used = 0;

// 	// Floor-Zuweisung
// 	for (let i = 0; i < slotTargets.length; i++) {
// 		const v = Math.floor(slotTargets[i]);
// 		slots[i] = v;
// 		used += v;

// 		remainders.push({
// 			i,
// 			frac: slotTargets[i] - v,
// 		});
// 	}

// 	// enforceMinOne: exakt 1 Slot, nicht mehr
// 	if (enforceMinOne) {
// 		for (let i = 0; i < slots.length; i++) {
// 			if (displayPercents[i] > 0 && displayPercents[i] < 1 && slots[i] === 0) {
// 				slots[i] = 1;
// 				used++;
// 			}
// 		}
// 	}

// 	// let slots = new Array(categories.length).fill(0);
// 	// let fixed = new Array(categories.length).fill(false);
// 	// let excluded = new Array(categories.length).fill(false);

// 	// 1. Unter-1%-Logik
// 	for (let i = 0; i < probs.length; i++) {
// 		const percent = probs[i] * 100;

// 		if (percent === 0) {
// 			excluded[i] = true;
// 			continue;
// 		}

// 		if (percent < MIN_PERCENT) {
// 			if (enforceMinOne) {
// 				slots[i] = 1;
// 				fixed[i] = true;
// 			} else {
// 				excluded[i] = true;
// 			}
// 		}
// 	}

// 	// let remainingSlots = totalSlots - slots.reduce((a, b) => a + b, 0);

// 	let variableRaw = rawSlots.map((v, i) => (fixed[i] || excluded[i] ? 0 : v));

// 	// 3. Floor für variable Kategorien
// 	for (let i = 0; i < slots.length; i++) {
// 		if (!fixed[i] && !excluded[i]) {
// 			const v = Math.floor(variableRaw[i]);
// 			slots[i] += v;
// 			remainingSlots -= v;
// 		}
// 	}

// 	// 4. Bruchteile verteilen (NUR auf variable Kategorien)
// 	const order = variableRaw
// 		.map((v, i) => ({
// 			i,
// 			frac: v - Math.floor(v),
// 		}))
// 		.filter((o) => !fixed[o.i] && !excluded[o.i])
// 		.sort((a, b) => b.frac - a.frac);

// 	let diff = totalSlots - used;

// 	remainders.sort((a, b) => b.frac - a.frac);

// 	let idx = 0;
// 	while (diff > 0 && remainders.length > 0) {
// 		slots[remainders[idx % remainders.length].i]++;
// 		diff--;
// 		idx++;
// 	}

// 	// let idx = 0;
// 	// while (remainingSlots > 0 && order.length > 0) {
// 	// 	slots[order[idx % order.length].i]++;
// 	// 	remainingSlots--;
// 	// 	idx++;
// 	// }
// 	// === OPTION B: Prozentwerte auf aktive Kategorien normieren ===
// 	const activeProbSum = probs.reduce((sum, p, i) => (excluded[i] ? sum : sum + p), 0);

// 	const displayPercents = probs.map((p, i) => {
// 		if (excluded[i] || activeProbSum === 0) return 0;
// 		return (p / activeProbSum) * 100;
// 	});

// 	// Schritt 4: Zahlenbereiche vergeben
// 	let current = min;
// 	let results = [];

// 	for (let i = 0; i < categories.length; i++) {
// 		const count = slots[i];

// 		if (count === 0) {
// 			results.push({
// 				name: categories[i],
// 				from: null,
// 				to: null,
// 				slots: 0,
// 				percent: displayPercents[i].toFixed(2),
// 			});
// 			continue;
// 		}

// 		const from = current;
// 		const to = current + count - 1;

// 		results.push({
// 			name: categories[i],
// 			from,
// 			to,
// 			slots: count,
// 			percent: displayPercents[i].toFixed(2),
// 		});

// 		current = to + 1;
// 	}
// 	// Sicherheitscheck: Skala vollständig belegt?
// 	if (current !== max + 1) {
// 		console.warn(
// 			'Skala nicht vollständig belegt:',
// 			'current =',
// 			current,
// 			'expected =',
// 			max + 1,
// 		);
// 	}
// 	// Ausgabe
// 	const jsonObject = {};
// 	results.forEach((r, i) => {
// 		jsonObject[i + 1] = r;
// 	});

// 	jsonOutput.value = JSON.stringify(jsonObject, null, 2);

// 	// Formatierung anpassen
// 	jsonOutput.value = jsonOutput.value.replace(/"([^"]+)":/g, '$1:');
// 	const regex = /"(-?[0-9]+\.{0,1}[0-9]*)"/g;
// 	jsonOutput.value = jsonOutput.value.replace(regex, '$1');

// 	const tbody = tableBody;
// 	tbody.innerHTML = '';
// 	results.forEach((r) => {
// 		const tr = tbody.insertRow();
// 		tr.insertCell().textContent = r.name;
// 		tr.insertCell().textContent = r.from;
// 		tr.insertCell().textContent = r.to;
// 		tr.insertCell().textContent = r.slots;
// 		tr.insertCell().textContent = r.percent.replace('.', ',');
// 	});
// }

function calculate() {
	const preset = document.getElementById('sigmaPreset').value;
	const min = parseInt(minValue.value, 10);
	const max = parseInt(maxValue.value, 10);
	const categories = getCategories();
	const meanIndex = parseInt(meanSelect.value, 10);
	const enforceMinOne = minOneCheckbox.checked;

	if (categories.length === 0 || isNaN(meanIndex)) return;

	const totalSlots = max - min + 1;

	/* ---------------- Sigma ---------------- */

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

	const sigma = totalSlots / sigmaFactor;

	/* ---------------- Mean ---------------- */

	const mean = min + (meanIndex + 0.5) * (totalSlots / categories.length);

	/* ---------------- Wahrscheinlichkeiten ---------------- */

	const probs = [];
	for (let i = 0; i < categories.length; i++) {
		const a = (i / categories.length) * totalSlots + min;
		const b = ((i + 1) / categories.length) * totalSlots + min;
		probs.push(normalCDF(b, mean, sigma) - normalCDF(a, mean, sigma));
	}

	/* ---------------- Exclusion-Logik ---------------- */

	const MIN_PERCENT = 1;
	const excluded = new Array(categories.length).fill(false);

	for (let i = 0; i < probs.length; i++) {
		const percent = probs[i] * 100;
		if (percent === 0) excluded[i] = true;
		if (percent > 0 && percent < MIN_PERCENT && !enforceMinOne) {
			excluded[i] = true;
		}
	}

	/* ---------------- Anzeige-Prozente (Option B) ---------------- */

	const activeProbSum = probs.reduce((sum, p, i) => (excluded[i] ? sum : sum + p), 0);

	const displayPercents = probs.map((p, i) => {
		if (excluded[i] || activeProbSum === 0) return 0;
		return (p / activeProbSum) * 100;
	});

	// /* ---------------- Slots aus Prozenten ---------------- */

	// const slotTargets = displayPercents.map((p) => (p / 100) * totalSlots);

	// const slots = new Array(categories.length).fill(0);
	// const remainders = [];
	// let used = 0;

	// // Floor-Zuweisung
	// for (let i = 0; i < slotTargets.length; i++) {
	// 	const v = Math.floor(slotTargets[i]);
	// 	slots[i] = v;
	// 	used += v;

	// 	remainders.push({
	// 		i,
	// 		frac: slotTargets[i] - v,
	// 	});
	// }

	// // enforceMinOne → exakt 1 Slot
	// if (enforceMinOne) {
	// 	for (let i = 0; i < slots.length; i++) {
	// 		if (displayPercents[i] > 0 && displayPercents[i] < 1 && slots[i] === 0) {
	// 			slots[i] = 1;
	// 			used++;
	// 		}
	// 	}
	// }

	// // Rest verteilen
	// let diff = totalSlots - used;
	// remainders.sort((a, b) => b.frac - a.frac);

	// let idx = 0;
	// while (diff > 0 && remainders.length > 0) {
	// 	slots[remainders[idx % remainders.length].i]++;
	// 	diff--;
	// 	idx++;
	// }

	// ---------------- Slots aus Prozenten ----------------
	const slotTargets = displayPercents.map((p) => (p / 100) * totalSlots);
	let slots = new Array(categories.length).fill(0);
	let remainders = [];
	let used = 0;

	// Floor-Zuweisung
	for (let i = 0; i < slotTargets.length; i++) {
		const v = Math.floor(slotTargets[i]);
		slots[i] = v;
		used += v;
		remainders.push({i, frac: slotTargets[i] - v});
	}

	// enforceMinOne → exakt 1 Slot
	if (enforceMinOne) {
		for (let i = 0; i < slots.length; i++) {
			if (displayPercents[i] > 0 && displayPercents[i] < 1 && slots[i] === 0) {
				slots[i] = 1;
				used++;
			}
		}
	}

	// Diff berechnen
	let diff = totalSlots - used;

	// Rest verteilen (auf Bruchteile), aber nicht über totalSlots hinaus
	remainders.sort((a, b) => b.frac - a.frac);
	let idx = 0;
	while (diff > 0 && remainders.length > 0) {
		const i = remainders[idx % remainders.length].i;
		slots[i]++;
		diff--;
		idx++;
	}

	// --- Harte Korrektur: falls durch enforceMinOne zu viele Slots vergeben wurden ---
	if (diff < 0) {
		// Überschüssige Slots proportional reduzieren
		let excess = -diff;
		while (excess > 0) {
			// Nur Kategorien >1 reduzieren, wenn enforceMinOne true
			const candidates = slots
				.map((v, i) => ({i, v}))
				.filter((o) => !enforceMinOne || o.v > 1);

			if (candidates.length === 0) break;

			for (let c of candidates) {
				if (excess === 0) break;
				slots[c.i]--;
				excess--;
			}
		}
	}

	/* ---------------- Zahlenbereiche ---------------- */

	let current = min;
	const results = [];

	for (let i = 0; i < categories.length; i++) {
		const count = slots[i];

		if (count === 0) {
			results.push({
				name: categories[i],
				from: null,
				to: null,
				slots: 0,
				percent: displayPercents[i].toFixed(2),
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
			percent: displayPercents[i].toFixed(2),
		});

		current = to + 1;
	}

	// Sicherheitscheck
	if (current !== max + 1) {
		console.warn('Skala nicht vollständig belegt:', current, 'expected:', max + 1);
	}

	/* ---------------- Ausgabe ---------------- */

	// JSON Ausgabe (nur Kategorien mit Slots > 0 exportieren)
	const jsonObject = {};
	let exportIndex = 1;

	results.forEach((r) => {
		if (r.slots > 0) {
			jsonObject[exportIndex] = r;
			exportIndex++;
		}
	});

	jsonOutput.value = JSON.stringify(jsonObject, null, 2)
		.replace(/"([^"]+)":/g, '$1:')
		.replace(/"(-?\d+(\.\d+)?)"/g, '$1');

	tableBody.innerHTML = '';
	results.forEach((r) => {
		const tr = tableBody.insertRow();
		tr.insertCell().textContent = r.name;
		tr.insertCell().textContent = r.from;
		tr.insertCell().textContent = r.to;
		tr.insertCell().textContent = r.slots;
		tr.insertCell().textContent = r.percent.replace('.', ',');
	});
}
