<script>
	import DemoBadge from './DemoBadge.svelte';

	let { label, value, href, demo = false } = $props();
</script>

<a {href} class="la-card d-block text-decoration-none text-reset h-100">
	<div class="d-flex justify-content-between align-items-center gap-2">
		<span class="la-eyebrow">{label}</span>
		{#if demo}
			<DemoBadge />
		{/if}
	</div>
	<div class="la-kpi-value mt-2">{value}</div>
</a>
