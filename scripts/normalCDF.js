function normalCDF(x, mean, sigma) {
	return 0.5 * (1 + erf((x - mean) / (sigma * Math.sqrt(2))));
}
