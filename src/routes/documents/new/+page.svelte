<script>
	import { enhance } from '$app/forms';
	import { formatSizeMb } from '#lib/format.js';

	let { data, form } = $props();
	let user = $derived(data?.user);

	let fileInput = $state();
	let selectedFileName = $state('');
	let selectedFileSize = $state(0);
	let dragover = $state(false);
	let submitting = $state(false);
	let clientError = $state('');

	function selectFile(file = Object(null)) {
		clientError = '';
		if (!(file instanceof File)) {
			selectedFileName = '';
			selectedFileSize = 0;
			return;
		}
		const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
		if (!isPdf) {
			clientError =
				'Nur PDF-Dokumente (.pdf) werden unterstützt, da das bereitgestellte KI-Modell keine Bilddateien auslesen kann.';
			selectedFileName = '';
			selectedFileSize = 0;
			if (fileInput) fileInput.value = '';
			return;
		}
		selectedFileName = file.name;
		selectedFileSize = file.size;
	}
</script>

<div class="la-card mx-auto" style="max-width: 720px;">
	<div class="mb-3">
		<a href="/documents" class="text-decoration-none la-muted small">
			← Zurück zur Dokumentenliste
		</a>
	</div>

	<h1 class="h3 fw-bold mb-1">Dokument hochladen</h1>
	<p class="la-muted mb-4">
		Lade ein PDF-Dokument hoch. Die KI extrahiert Titel, Kategorie und Zusammenfassung automatisch.
	</p>

	<form
		method="POST"
		action="?/upload"
		enctype="multipart/form-data"
		use:enhance={() => {
			submitting = true;
			return async ({ update }) => {
				submitting = false;
				await update();
			};
		}}
	>
		<input
			bind:this={fileInput}
			type="file"
			name="file"
			class="d-none"
			accept="application/pdf"
			onchange={(event) => {
				const files = event.currentTarget.files;
				const file = files && files.length > 0 ? files[0] : null;
				selectFile(file);
			}}
		/>

		<div
			class="la-dropzone mb-3"
			class:dragover
			role="button"
			tabindex="0"
			onclick={() => fileInput?.click()}
			onkeydown={(event) => {
				if (event.key === 'Enter' || event.key === ' ') {
					event.preventDefault();
					fileInput?.click();
				}
			}}
			ondragover={(event) => {
				event.preventDefault();
				dragover = true;
			}}
			ondragleave={() => {
				dragover = false;
			}}
			ondrop={(event) => {
				event.preventDefault();
				dragover = false;
				const files = event.dataTransfer?.files;
				if (!files || files.length === 0 || !fileInput) return;
				selectFile(files[0]);
				if (clientError) return;
				const transfer = new DataTransfer();
				transfer.items.add(files[0]);
				fileInput.files = transfer.files;
			}}
		>
			<div class="fs-2 mb-2">⬆</div>
			<div class="fw-semibold">Datei hierher ziehen oder klicken zum Auswählen</div>
			<div class="la-muted small mt-1">Nur PDF-Dokumente (.pdf) · max. 10 MB</div>
			{#if selectedFileName}
				<div class="mt-3">
					<span class="la-badge la-badge-info">
						{selectedFileName} · {formatSizeMb(selectedFileSize / (1024 * 1024))}
					</span>
				</div>
			{/if}
		</div>

		<button type="submit" class="btn btn-primary" disabled={!selectedFileName || submitting}>
			{#if submitting}
				<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
				KI analysiert dein Dokument …
			{:else}
				Hochladen &amp; analysieren
			{/if}
		</button>

		{#if submitting}
			<p class="la-muted small mt-2 mb-0">Das kann bis zu einer Minute dauern.</p>
		{/if}
	</form>

	{#if clientError}
		<div class="alert alert-warning mt-3 mb-0" role="alert">{clientError}</div>
	{/if}

	{#if form?.uploadError}
		<div class="alert alert-danger mt-3 mb-0" role="alert">{form.uploadError}</div>
	{/if}

	{#if user?.user_roles?.includes('admin')}
		<details class="mt-4 pt-3 border-top">
			<summary class="fw-semibold" style="cursor: pointer;">Eintrag manuell anlegen</summary>
			<p class="la-muted small mt-2">
				Test-Funktion: Der Eintrag wird keinem Benutzer zugeordnet und ist nur für Admins sichtbar.
			</p>

			{#if form?.error}
				<div class="alert alert-danger" role="alert">{form.error}</div>
			{/if}

			<form method="POST" action="?/createDocument" use:enhance class="d-flex flex-column gap-3 mt-3">
				<div>
					<label for="originalFilename" class="form-label fw-semibold">
						Original Filename *
					</label>
					<input
						id="originalFilename"
						name="originalFilename"
						type="text"
						class="form-control"
						placeholder="e.g. invoice_2026.pdf"
						required
					/>
				</div>

				<div>
					<label for="state" class="form-label fw-semibold">State *</label>
					<select id="state" name="state" class="form-select" required>
						<option value="UPLOADED">UPLOADED</option>
						<option value="PROCESSING">PROCESSING</option>
						<option value="COMPLETED">COMPLETED</option>
						<option value="FAILED">FAILED</option>
					</select>
				</div>

				<div>
					<label for="generatedTitle" class="form-label fw-semibold">
						Generated Title (Optional)
					</label>
					<input
						id="generatedTitle"
						name="generatedTitle"
						type="text"
						class="form-control"
						placeholder="e.g. 2026-10-20_Tax_Invoice"
					/>
				</div>

				<div>
					<label for="extractedText" class="form-label fw-semibold">
						Extracted Text (Optional)
					</label>
					<textarea
						id="extractedText"
						name="extractedText"
						rows="3"
						class="form-control"
						placeholder="Optional OCR text..."
					></textarea>
				</div>

				<div>
					<button type="submit" class="btn btn-primary">Create Document</button>
				</div>
			</form>
		</details>
	{/if}
</div>