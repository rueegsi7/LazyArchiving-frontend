<script>
	import DemoNotice from '#lib/components/DemoNotice.svelte';
	import DemoBadge from '#lib/components/DemoBadge.svelte';
	import KebabMenu from '#lib/components/KebabMenu.svelte';
	import { dummyShares } from '#lib/dummy.js';

	let showModal = $state(false);
	let selectedDoc = $state(dummyShares[0]?.documentTitle ?? '');
	let validity = $state('24 Std.');
	let maxViews = $state(1);

	async function copyShareLink(token = '') {
		try {
			await navigator.clipboard.writeText(`${location.origin}/share/${token}`);
		} catch {
		}
	}
</script>

<svelte:window
	onkeydown={(event) => {
		if (showModal && event.key === 'Escape') {
			showModal = false;
		}
	}}
/>

<DemoNotice />

<div class="mb-4">
	<h1 class="h3 fw-bold mb-1">Freigaben</h1>
	<p class="la-muted mb-0">Teile Dokumente sicher und zeitlich begrenzt.</p>
</div>

<div class="row g-4">
	<div class="col-lg-7">
		<div class="la-card h-100">
			<div class="d-flex align-items-center gap-2 mb-3">
				<h2 class="h5 fw-bold mb-0">Aktive One-Time-Links</h2>
				<DemoBadge />
			</div>

			<div class="d-flex flex-column">
				{#each dummyShares as share, index}
					<div
						class="d-flex align-items-center justify-content-between gap-3 py-3 {index <
						dummyShares.length - 1
							? 'border-bottom'
							: ''}"
					>
						<div class="d-flex align-items-center gap-3 min-w-0">
							<span class="fs-5">📄</span>
							<div class="min-w-0">
								<div class="fw-semibold text-truncate">{share.documentTitle}</div>
								<div class="d-flex align-items-center gap-2 mt-1 flex-wrap">
									<span
										class="la-badge {share.accessLabel === '1x geöffnet'
											? 'la-badge-info'
											: 'la-badge-muted'}"
									>
										{share.accessLabel}
									</span>
									<span class="la-muted small">{share.remainingLabel}</span>
								</div>
							</div>
						</div>

						<KebabMenu
							items={[
								{ label: 'Link kopieren', onclick: () => copyShareLink(share.token) },
								{ label: 'Widerrufen', danger: true, disabled: true }
							]}
						/>
					</div>
				{/each}
			</div>
		</div>
	</div>

	<div class="col-lg-5">
		<div class="la-card-dark">
			<div class="d-flex align-items-center gap-2 mb-2">
				<h2 class="h5 fw-bold mb-0">Sicher teilen</h2>
				<DemoBadge />
			</div>
			<p class="small opacity-75 mb-3">
				Erstelle einen Link, der nach Ablauf oder Aufruf automatisch ungültig wird.
			</p>
			<button type="button" class="btn btn-accent" onclick={() => (showModal = true)}>
				One-Time-Link erstellen
			</button>
		</div>
	</div>
</div>

{#if showModal}
	<div
		class="la-modal-backdrop"
		role="dialog"
		aria-modal="true"
		aria-labelledby="share-modal-title"
		tabindex="-1"
		onclick={(event) => {
			if (event.target === event.currentTarget) {
				showModal = false;
			}
		}}
		onkeydown={(event) => {
			if (event.key === 'Escape') {
				showModal = false;
			}
		}}
	>
		<div class="la-card w-100" style="max-width: 480px;">
			<div class="d-flex justify-content-between align-items-center mb-3">
				<h2 id="share-modal-title" class="h5 fw-bold mb-0">One-Time-Link erstellen</h2>
				<DemoBadge />
			</div>

			<div class="d-flex flex-column gap-3">
				<div>
					<label for="share-doc" class="form-label small fw-semibold mb-1">Dokument</label>
					<select id="share-doc" class="form-select" bind:value={selectedDoc}>
						{#each dummyShares as share}
							<option value={share.documentTitle}>{share.documentTitle}</option>
						{/each}
					</select>
				</div>

				<div>
					<div class="form-label small fw-semibold mb-1">Gültigkeit</div>
					<div class="d-flex gap-3 flex-wrap">
						{#each ['3 Std.', '24 Std.', '7 Tage'] as option}
							<label class="form-check-label d-inline-flex align-items-center gap-1">
								<input
									type="radio"
									name="validity"
									class="form-check-input"
									value={option}
									bind:group={validity}
								/>
								<span>{option}</span>
							</label>
						{/each}
					</div>
				</div>

				<div>
					<label for="share-max-views" class="form-label small fw-semibold mb-1">
						Maximale Aufrufe
					</label>
					<input
						id="share-max-views"
						type="number"
						min="1"
						class="form-control"
						bind:value={maxViews}
					/>
				</div>

				<div class="d-flex justify-content-end gap-2 mt-2">
					<button
						type="button"
						class="btn btn-outline-primary"
						onclick={() => (showModal = false)}
					>
						Abbrechen
					</button>
					<button
						type="button"
						class="btn btn-primary"
						disabled
						title="Folgt in einem späteren Issue"
					>
						Link erstellen
					</button>
				</div>
			</div>
		</div>
	</div>
{/if}
