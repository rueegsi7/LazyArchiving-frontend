export const dummyKpis = { activeShares: 3, rules: 5 };

export const quota = { used: 23, limit: 30 };

export const categoryTabs = [
	{ label: 'Alle', count: 128 },
	{ label: 'Verträge', count: 19 },
	{ label: 'Rechnungen', count: 24 },
	{ label: 'Versicherungen', count: 15 }
];

export const dummyShares = [
	{
		id: 's1',
		token: 'demo-token-1',
		documentTitle: '2026-03-14_Swisscom_89.90',
		accessLabel: 'Nicht geöffnet',
		remainingLabel: 'Noch 3 Std.'
	},
	{
		id: 's2',
		token: 'demo-token-2',
		documentTitle: 'Mietvertrag_Musterstrasse_12',
		accessLabel: '1x geöffnet',
		remainingLabel: 'Noch 18 Std.'
	},
	{
		id: 's3',
		token: 'demo-token-3',
		documentTitle: 'Police_Hausrat_2026',
		accessLabel: 'Nicht geöffnet',
		remainingLabel: 'Noch 6 Tage'
	}
];

export const dummyRules = [
	{
		id: 'r1',
		name: 'Rechnungen',
		targetCategory: 'Rechnung',
		namePattern: '{datum}_{anbieter}_{betrag}',
		folderPathPattern: '/{jahr}/Finanzen/Rechnungen/{anbieter}',
		active: true,
		priority: 1
	},
	{
		id: 'r2',
		name: 'Verträge',
		targetCategory: 'Vertrag',
		namePattern: '{typ}_{vertragspartner}',
		folderPathPattern: '/{jahr}/Finanzen/Verträge',
		active: true,
		priority: 2
	},
	{
		id: 'r3',
		name: 'Versicherungen',
		targetCategory: 'Versicherung',
		namePattern: '{anbieter}_{police}',
		folderPathPattern: '/{jahr}/Finanzen/Versicherungen',
		active: false,
		priority: 3
	}
];

export const placeholders = [
	'{datum}',
	'{jahr}',
	'{anbieter}',
	'{betrag}',
	'{typ}',
	'{kategorie}',
	'{vertragspartner}',
	'{police}'
];

export const placeholderSamples = {
	datum: '2026-03-14',
	jahr: '2026',
	anbieter: 'Swisscom',
	betrag: '89.90',
	typ: 'Rechnung',
	kategorie: 'Rechnungen',
	vertragspartner: 'Muster AG',
	police: 'P-884201'
};

export const folderTree = [
	{
		name: '2026',
		count: 72,
		children: [
			{
				name: 'Finanzen',
				count: 38,
				children: [
					{ name: 'Rechnungen', count: 24, children: [] },
					{ name: 'Verträge', count: 19, children: [] },
					{ name: 'Versicherungen', count: 15, children: [] }
				]
			}
		]
	},
	{ name: 'Privat', count: 56, children: [] }
];

export const guestDocument = {
	title: '2026-03-14_Swisscom_89.90',
	category: 'Rechnungen',
	dateLabel: '14. März 2026',
	summary: 'Monatsrechnung Swisscom für Mobilfunk, Betrag CHF 89.90, fällig am 30.03.2026.'
};
