<script>
	import { enhance } from '$app/forms';
	import KebabMenu from '#lib/components/KebabMenu.svelte';
	import { formatDateTime } from '#lib/format.js';

	let { data, form } = $props();
	let showModal = $state(false);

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

<div class="mb-4">
	<h1 class="h3 fw-bold mb-1">Freigaben</h1>
	<p class="la-muted mb-0">Teile Dokumente sicher und zeitlich begrenzt.</p>
</div>

{#if data.loadError}
	<div class="alert alert-danger mb-4" role="alert">{data.loadError}</div>
{/if}

{#if form?.success}
	<div class="alert alert-success mb-4" role="alert">{form.success}</div>
{/if}

{#if form?.error}
	<div class="alert alert-danger mb-4" role="alert">{form.error}</div>
{/if}

<div class="row g-4">
	<div class="col-lg-7">
		<div class="la-card h-100">
			<div class="d-flex align-items-center gap-2 mb-3">
				<h2 class="h5 fw-bold mb-0">Aktive One-Time-Links</h2>
			</div>

			{#if (data.shares ?? []).length === 0}
				<div class="text-center py-4">
					<p class="la-muted mb-0">Keine aktiven Freigaben vorhanden.</p>
				</div>
			{:else}
				<div class="d-flex flex-column">
					{#each data.shares as share, index}
						<div
							class="d-flex align-items-center justify-content-between gap-3 py-3 {index <
							data.shares.length - 1
								? 'border-bottom'
								: ''}"
						>
							<div class="d-flex align-items-center gap-3 min-w-0">
								<span class="fs-5">📄</span>
								<div class="min-w-0">
									<div class="fw-semibold text-truncate">{share.documentTitle}</div>
									<div class="d-flex align-items-center gap-2 mt-1 flex-wrap">
										<span
											class="la-badge {share.currentViews > 0
												? 'la-badge-info'
												: 'la-badge-muted'}"
										>
											{share.currentViews > 0
												? `${share.currentViews}x geöffnet`
												: 'Nicht geöffnet'}
										</span>
										{#if share.recipientEmail}
											<span class="la-muted small">{share.recipientEmail}</span>
										{/if}
										{#if share.expiresAt}
											<span class="la-muted small">Gültig bis {formatDateTime(share.expiresAt)}</span>
										{/if}
									</div>
								</div>
							</div>

							<KebabMenu
								items={[
									{ label: 'Link kopieren', onclick: () => copyShareLink(share.token) },
									{
										label: 'Widerrufen',
										formAction: `?/revoke&id=${encodeURIComponent(share.id)}`,
										danger: true,
										confirm: 'Freigabe wirklich widerrufen?'
									}
								]}
							/>
						</div>
					{/each}
				</div>
			{/if}
		</div>
	</div>

	<div class="col-lg-5">
		<div class="la-card-dark">
			<div class="d-flex align-items-center gap-2 mb-2">
				<h2 class="h5 fw-bold mb-0">Sicher teilen</h2>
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
			</div>

			{#if form?.error}
				<div class="alert alert-danger mb-3" role="alert">{form.error}</div>
			{/if}

			<form
				method="POST"
				action="?/create"
				use:enhance={() => {
					return async ({ result, update }) => {
						await update();
						if (result.type === 'success') {
							showModal = false;
						}
					};
				}}
				class="d-flex flex-column gap-3"
			>
				<div>
					<label for="share-doc" class="form-label small fw-semibold mb-1">Dokument</label>
					<select id="share-doc" name="documentId" class="form-select" required>
						{#each (data.documents ?? []) as doc}
							<option value={doc.id}>{doc.generatedTitle || doc.originalFilename || doc.id}</option>
						{/each}
					</select>
				</div>

				<div>
					<label for="share-email" class="form-label small fw-semibold mb-1">Empfänger-E-Mail</label>
					<input
						id="share-email"
						type="email"
						name="recipientEmail"
						class="form-control"
						placeholder="empfaenger@beispiel.ch"
						required
					/>
				</div>

				<div>
					<div class="form-label small fw-semibold mb-1">Gültigkeit</div>
					<div class="d-flex gap-3 flex-wrap">
						<label class="form-check-label d-inline-flex align-items-center gap-1">
							<input
								type="radio"
								name="expiresInHours"
								class="form-check-input"
								value="3"
							/>
							<span>3 Std.</span>
						</label>
						<label class="form-check-label d-inline-flex align-items-center gap-1">
							<input
								type="radio"
								name="expiresInHours"
								class="form-check-input"
								value="24"
								checked
							/>
							<span>24 Std.</span>
						</label>
						<label class="form-check-label d-inline-flex align-items-center gap-1">
							<input
								type="radio"
								name="expiresInHours"
								class="form-check-input"
								value="168"
							/>
							<span>7 Tage</span>
						</label>
					</div>
				</div>

				<div>
					<label for="share-max-views" class="form-label small fw-semibold mb-1">
						Maximale Aufrufe
					</label>
					<input
						id="share-max-views"
						type="number"
						name="maxViews"
						min="1"
						class="form-control"
						value="1"
						required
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
						type="submit"
						class="btn btn-primary"
					>
						Link erstellen
					</button>
				</div>
			</form>
		</div>
	</div>
{/if}
