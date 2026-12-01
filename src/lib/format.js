export function formatDateTime(iso = '') {
	if (!iso) return '–';
	const date = new Date(iso);
	if (Number.isNaN(date.getTime())) return '–';

	const now = new Date();
	const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
	const yesterday = new Date(today);
	yesterday.setDate(today.getDate() - 1);
	const target = new Date(date.getFullYear(), date.getMonth(), date.getDate());

	const time = date.toLocaleTimeString('de-CH', { hour: '2-digit', minute: '2-digit' });
	if (target.getTime() === today.getTime()) return `Heute, ${time}`;
	if (target.getTime() === yesterday.getTime()) return `Gestern, ${time}`;

	const datePart = date.toLocaleDateString('de-CH', { day: '2-digit', month: 'short' });
	return `${datePart}, ${time}`;
}

export function formatSizeMb(n = 0) {
	if (n === null || n === undefined || Number.isNaN(Number(n))) return '–';
	const num = Number(n);
	if (num < 0.1) return '< 0.1 MB';
	return `${num.toFixed(1)} MB`;
}

export function initials(name = '') {
	if (!name || !String(name).trim()) return '?';
	const parts = String(name).trim().split(/\s+/).filter(Boolean);
	return parts
		.slice(0, 2)
		.map((part) => part[0].toUpperCase())
		.join('') || '?';
}

export function greeting(date = new Date()) {
	const hour = date.getHours();
	if (hour < 11) return 'Guten Morgen';
	if (hour < 18) return 'Guten Tag';
	return 'Guten Abend';
}
