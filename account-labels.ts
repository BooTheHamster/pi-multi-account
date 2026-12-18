export function validAccountLabel(value: unknown): value is string {
	return typeof value === "string" && value.trim().length > 0 && value.length <= 160 && !/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u.test(value.replaceAll("\u200d", ""));
}

export function normalizeAccountLabels(value: unknown): Record<string, string> {
	if (!value || typeof value !== "object" || Array.isArray(value)) return {};
	return Object.fromEntries(Object.entries(value).filter(([, label]) => validAccountLabel(label)));
}

export function accountLabel(labels: Record<string, string>, provider: string, fallback = provider): string {
	return Object.hasOwn(labels, provider) ? labels[provider] : fallback;
}

export function updateAccountLabels(value: unknown, ids: string[], name?: string): Record<string, unknown> {
	if (value !== undefined && (!value || typeof value !== "object" || Array.isArray(value))) throw new Error("accountLabels must be an object");
	const labels = { ...(value as Record<string, unknown> | undefined) };
	for (const id of ids) {
		if (name === undefined) delete labels[id];
		else Object.defineProperty(labels, id, { value: name, enumerable: true, configurable: true, writable: true });
	}
	return labels;
}
