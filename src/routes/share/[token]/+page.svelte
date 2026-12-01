<script>
	import { page } from '$app/state';
	import DemoBadge from '#lib/components/DemoBadge.svelte';
	import { guestDocument } from '#lib/dummy.js';

	let token = $derived(page.params.token);
	let isExpired = $derived(token === 'expired' || token === 'revoked' || token === 'gone');
</script>

<div class="la-guest-wrap">
	<div class="la-card la-guest-card p-4">
		<div class="d-flex justify-content-between align-items-center mb-4">
			<div class="d-flex align-items-center gap-2 fw-bold">
				<span class="la-brand-mark">L</span>
				<span>LazyArchiving</span>
			</div>
			<DemoBadge />
		</div>

		{#if !isExpired}
			<div class="la-eyebrow mb-1">GETEILTES DOKUMENT</div>
			<h1 class="h4 fw-bold mb-1">{guestDocument.title}</h1>
			<div class="la-muted small mb-3">
				{guestDocument.category} · {guestDocument.dateLabel}
			</div>
			<p class="mb-3">{guestDocument.summary}</p>
			<div class="alert alert-info small mb-4" role="status">
				Dieser Link ist nur begrenzt gültig.
			</div>
			<button
				type="button"
				class="btn btn-primary w-100"
				disabled
				title="Folgt in einem späteren Issue"
			>
				Herunterladen
			</button>
		{:else}
			<div class="text-center py-3">
				<div class="fs-1 mb-2">⏳</div>
				<h1 class="h4 fw-bold mb-2">Dieser Link ist nicht mehr gültig</h1>
				<p class="la-muted mb-0">
					Der Link ist abgelaufen, wurde bereits verwendet oder vom Besitzer widerrufen. Bitte
					fordere einen neuen Link an.
				</p>
			</div>
		{/if}
	</div>
</div>
