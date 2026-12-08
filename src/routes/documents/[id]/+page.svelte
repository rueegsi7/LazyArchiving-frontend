<script>
	import { enhance } from '$app/forms';
	import StatusBadge from '#lib/components/StatusBadge.svelte';
	import DemoBadge from '#lib/components/DemoBadge.svelte';
	import { formatDateTime, formatSizeMb } from '#lib/format.js';

	let { data, form } = $props();
	let doc = $derived(data.doc);
	let metadataEntries = $derived(Object.entries(doc?.extractedMetadata ?? {}));
	let reanalyzing = $state(false);
</script>

<div class="mb-3">
	<a href="/documents" class="text-decoration-none la-muted small">← Zurück zu Dokumente</a>
</div>

<div class="mb-4">
	<div class="d-flex align-items-center flex-wrap gap-2">
		<h1 class="h3 fw-bold mb-0">{doc.generatedTitle || doc.originalFilename}</h1>
		<StatusBadge state={doc.state} aiAnalyzed={doc.aiAnalyzed} />
	</div>
	<div class="la-muted small mt-1">
		{doc.originalFilename} · {formatSizeMb(doc.fileSizeMb)} · {formatDateTime(doc.createdAt)}
	</div>
</div>

<div class="row g-4">
	<div class="col-lg-6">
		<div class="la-card h-100">
			<h2 class="h5 fw-bold mb-3">Vorschau</h2>

			{#if doc.state === 'FAILED'}
				<div class="alert alert-warning mb-3" role="alert">
					Die KI-Analyse ist fehlgeschlagen. Die Originaldatei ist erhalten.
				</div>
			{/if}

			{#if doc.mimeType?.startsWith('image/')}
				<img
					src="/documents/{doc.id}/download?inline=1"
					alt={doc.originalFilename}
					class="img-fluid rounded"
				/>
			{:else if doc.mimeType === 'application/pdf'}
				<iframe
					src="/documents/{doc.id}/download?inline=1"
					title="Vorschau"
					class="la-preview-frame"
				></iframe>
			{:else}
				<p class="la-muted mb-0">Für diesen Dateityp ist keine Vorschau verfügbar.</p>
			{/if}
		</div>
	</div>

	<div class="col-lg-6">
		<form method="POST" action="?/update" use:enhance class="la-card h-100 d-flex flex-column gap-3">
			<h2 class="h5 fw-bold mb-0">Details</h2>

			{#if form?.saveSuccess}
				<div class="alert alert-success mb-0" role="alert">{form.saveSuccess}</div>
			{/if}
			{#if form?.saveError}
				<div class="alert alert-danger mb-0" role="alert">{form.saveError}</div>
			{/if}

			<div>
				<label for="doc-title" class="form-label small fw-semibold mb-1">Titel</label>
				<input
					id="doc-title"
					name="generatedTitle"
					type="text"
					class="form-control"
					value={doc.generatedTitle || ''}
				/>
			</div>

			<div class="row g-3">
				<div class="col-sm-6">
					<label for="doc-category" class="form-label small fw-semibold mb-1">Kategorie</label>
					<input
						id="doc-category"
						name="category"
						type="text"
						class="form-control"
						value={doc.category || ''}
					/>
				</div>
				<div class="col-sm-6">
					<label for="doc-folder" class="form-label small fw-semibold mb-1">Ordnerpfad</label>
					<input
						id="doc-folder"
						name="folderPath"
						type="text"
						class="form-control"
						value={doc.folderPath || ''}
					/>
				</div>
			</div>

			<div>
				<label for="doc-summary" class="form-label small fw-semibold mb-1">
					KI-Zusammenfassung
				</label>
				<textarea
					id="doc-summary"
					name="aiSummary"
					class="form-control"
					rows="3"
					value={doc.aiSummary || ''}
				></textarea>
			</div>

			<div>
				<div class="form-label small fw-semibold mb-1">Metadaten</div>
				{#if metadataEntries.length === 0}
					<div class="la-muted small">Keine Metadaten</div>
				{:else}
					<ul class="list-unstyled small mb-0 d-flex flex-column gap-1">
						{#each metadataEntries as [key, value]}
							<li><span class="fw-semibold">{key}:</span> {value}</li>
						{/each}
					</ul>
				{/if}
			</div>

			<div>
				<label for="doc-text" class="form-label small fw-semibold mb-1">Extrahierter Text</label>
				<textarea
					id="doc-text"
					name="extractedText"
					class="form-control"
					rows="8"
					value={doc.extractedText || ''}
				></textarea>
			</div>

			<div class="d-flex align-items-center gap-2">
				<button type="submit" class="btn btn-primary">Änderungen speichern</button>
			</div>
		</form>
	</div>
</div>

<div class="la-card mt-4">
	<div class="d-flex flex-wrap align-items-center gap-2">
		<a
			class="btn btn-primary"
			href="/documents/{doc.id}/download"
			download
			data-sveltekit-reload
		>
			Herunterladen
		</a>

		<a class="btn btn-accent" href="/shares">One-Time-Link erstellen</a>

		<form
			method="POST"
			action="?/reanalyze"
			use:enhance={() => {
				reanalyzing = true;
				return async ({ update }) => {
					await update();
					reanalyzing = false;
				};
			}}
		>
			<button type="submit" class="btn btn-secondary" disabled={reanalyzing}>
				{reanalyzing ? 'Analysiere …' : 'Erneut mit KI analysieren'}
			</button>
		</form>

		<div class="d-inline-flex align-items-center gap-1">
			<button
				type="button"
				class="btn btn-secondary"
				disabled
				title="Folgt in einem späteren Issue"
			>
				Notiz exportieren
			</button>
			<DemoBadge />
		</div>

		<form
			method="POST"
			action="?/delete"
			use:enhance
			class="ms-auto"
			onsubmit={(event) => {
				if (!window.confirm('Dokument wirklich löschen?')) {
					event.preventDefault();
				}
			}}
		>
			<button type="submit" class="btn btn-outline-danger">Löschen</button>
		</form>
	</div>

	{#if form?.reanalyzeSuccess}
		<div class="alert alert-success mt-3 mb-0" role="alert">{form.reanalyzeSuccess}</div>
	{/if}
	{#if form?.reanalyzeError}
		<div class="alert alert-danger mt-3 mb-0" role="alert">{form.reanalyzeError}</div>
	{/if}
	{#if form?.deleteError}
		<div class="alert alert-danger mt-3 mb-0" role="alert">{form.deleteError}</div>
	{/if}
</div>
