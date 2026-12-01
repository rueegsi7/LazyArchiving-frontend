<script>
	let { state = '', aiAnalyzed = false } = $props();

	let badge = $derived.by(() => {
		if (state === 'FAILED') {
			return { label: 'Fehlgeschlagen', cls: 'la-badge-danger' };
		}
		if (state === 'PROCESSING') {
			return { label: 'In Verarbeitung', cls: 'la-badge-warning' };
		}
		if (state === 'UPLOADED') {
			return { label: 'Hochgeladen', cls: 'la-badge-muted' };
		}
		if (state === 'COMPLETED') {
			return aiAnalyzed
				? { label: 'KI analysiert', cls: 'la-badge-success' }
				: { label: 'Archiviert', cls: 'la-badge-info' };
		}
		return { label: state || '–', cls: 'la-badge-muted' };
	});
</script>

<span class="la-badge {badge.cls}">{badge.label}</span>
