<script>
	import { enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import FolderNode from '#lib/components/FolderNode.svelte';
	import { formatDateTime } from '#lib/format.js';

	let { data, form } = $props();
	let tree = $derived(data.tree ?? []);
	let loadError = $derived(data.loadError);
	let summary = $derived(data.summary ?? data.accountSummary);
	let watchFolderName = $derived(summary?.watchFolderName ?? '');
	let watchActive = $derived(Boolean(summary?.watchActive));
	let watchLastCheckedAt = $derived(summary?.watchLastCheckedAt ?? '');
	let watchUploadCount = $derived(summary?.watchUploadCount ?? 0);

	let directoryHandle = $state(Object(null));
	let hasDirectoryHandle = $state(false);
	let fallbackFiles = $state(Array.of(new File([], '')).slice(1));
	let fallbackInput = $state();
	let scanning = $state(false);
	let watchMessage = $state('');
	let watchError = $state('');
	let uploadedNames = $state(new Set());

	function isPdfFile(file = new File([], '')) {
		return Boolean(
			file && (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf'))
		);
	}

	async function persistWatchState(folderName = '', active = false, addedUploads = 0) {
		const body = new FormData();
		body.set('watchFolderName', folderName || '');
		body.set('watchActive', String(active));
		body.set('addedUploads', String(addedUploads));
		const res = await fetch('?/updateWatch', { method: 'POST', body });
		if (!res.ok) {
			throw new Error('Auto-Upload-Status konnte nicht gespeichert werden.');
		}
		await invalidateAll();
	}

	async function uploadPdfFiles(files = Array.of(new File([], '')).slice(1), folderName = '') {
		scanning = true;
		watchError = '';
		watchMessage = '';
		try {
			const pdfFiles = files.filter((file) => isPdfFile(file) && !uploadedNames.has(file.name));
			let added = 0;
			const nextUploaded = new Set(uploadedNames);

			for (const file of pdfFiles) {
				const body = new FormData();
				body.append('file', file, file.name);
				const res = await fetch('/api/watch-upload', { method: 'POST', body });
				if (!res.ok) {
					const payload = await res.json().catch(() => ({}));
					throw new Error(payload?.error || `Upload fehlgeschlagen (${file.name}).`);
				}
				nextUploaded.add(file.name);
				added += 1;
			}

			uploadedNames = nextUploaded;
			await persistWatchState(folderName, true, added);
			watchMessage =
				added > 0
					? `${added} PDF-Datei(en) aus «${folderName}» hochgeladen.`
					: `Ordner «${folderName}» geprüft – keine neuen PDF-Dateien gefunden.`;
		} catch (err) {
			watchError = err instanceof Error ? err.message : 'Auto-Upload fehlgeschlagen.';
		} finally {
			scanning = false;
		}
	}

	async function chooseFolder() {
		watchError = '';
		watchMessage = '';
		const showPicker =
			typeof window !== 'undefined' ? Reflect.get(window, 'showDirectoryPicker') : null;
		if (typeof showPicker === 'function') {
			try {
				const handle = await showPicker({ mode: 'read' });
				directoryHandle = handle;
				hasDirectoryHandle = true;
				fallbackFiles = [];
				uploadedNames = new Set();
				const files = [];
				for await (const entry of handle.values()) {
					if (entry.kind === 'file') {
						files.push(await entry.getFile());
					}
				}
				await uploadPdfFiles(files, handle.name);
			} catch (err) {
				if (!(err instanceof Error && err.name === 'AbortError')) {
					watchError = err instanceof Error ? err.message : 'Ordner konnte nicht geöffnet werden.';
				}
			}
		} else {
			fallbackInput?.click();
		}
	}

	async function handleFallbackChange(event = Object(null)) {
		const files = Array.from(event.currentTarget.files ?? []);
		if (files.length === 0) return;
		const relPath = files[0].webkitRelativePath || '';
		const folderName = relPath.includes('/') ? relPath.split('/')[0] : 'Lokaler Ordner';
		directoryHandle = Object(null);
		hasDirectoryHandle = false;
		fallbackFiles = files;
		uploadedNames = new Set();
		await uploadPdfFiles(files, folderName);
	}

	async function scanNow() {
		if (hasDirectoryHandle) {
			scanning = true;
			try {
				const files = [];
				for await (const entry of directoryHandle.values()) {
					if (entry.kind === 'file') {
						files.push(await entry.getFile());
					}
				}
				await uploadPdfFiles(files, directoryHandle.name);
			} catch (err) {
				scanning = false;
				watchError = err instanceof Error ? err.message : 'Ordner konnte nicht gelesen werden.';
			}
			return;
		}
		if (fallbackFiles.length > 0) {
			await uploadPdfFiles(fallbackFiles, watchFolderName || 'Lokaler Ordner');
			return;
		}
		await chooseFolder();
	}

	async function toggleWatchActive() {
		if (!watchFolderName) return;
		scanning = true;
		watchError = '';
		watchMessage = '';
		try {
			await persistWatchState(watchFolderName, !watchActive, 0);
		} catch (err) {
			watchError = err instanceof Error ? err.message : 'Status konnte nicht geändert werden.';
		} finally {
			scanning = false;
		}
	}
</script>

<div class="mb-4">
	<h1 class="h3 fw-bold mb-1">Ablage &amp; Ordner</h1>
	<p class="la-muted mb-0">Deine Dokumente, automatisch einsortiert.</p>
</div>

{#if loadError}
	<div class="alert alert-danger mb-4" role="alert">{loadError}</div>
{/if}

<div class="row g-4">
	<div class="col-lg-7">
		<div class="la-card h-100">
			<div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
				<h2 class="h5 fw-bold mb-0">Ordnerstruktur</h2>
				<form method="POST" action="?/createFolder" use:enhance class="d-flex gap-2">
					<input
						type="text"
						name="path"
						class="form-control form-control-sm"
						placeholder="/2026/Steuern"
						aria-label="Neuer Ordnerpfad"
						required
					/>
					<button type="submit" class="btn btn-secondary btn-sm text-nowrap">
						Ordner hinzufügen
					</button>
				</form>
			</div>

			{#if form?.folderError}
				<div class="alert alert-danger mb-3" role="alert">{form.folderError}</div>
			{/if}
			{#if form?.folderSuccess}
				<div class="alert alert-success mb-3" role="alert">{form.folderSuccess}</div>
			{/if}

			{#if tree.length === 0}
				<p class="la-muted small mb-0">Noch keine Ordner vorhanden.</p>
			{:else}
				<div class="d-flex flex-column gap-1">
					{#each tree as node}
						<FolderNode {node} />
					{/each}
				</div>
			{/if}
		</div>
	</div>

	<div class="col-lg-5 d-flex flex-column gap-4">
		<div class="la-card-dark">
			<div class="d-flex justify-content-between align-items-center mb-2">
				<h2 class="h5 fw-bold mb-0">Auto-Upload-Ordner (Lokal)</h2>
			</div>
			<div class="fw-semibold mb-2">{watchFolderName || 'Kein Ordner gewählt'}</div>
			<div class="d-flex align-items-center gap-2 small mb-2">
				{#if watchFolderName && watchActive}
					<span class="la-dot-success"></span>
					<span>Überwachung aktiv</span>
				{:else if watchFolderName}
					<span>Überwachung pausiert</span>
				{:else}
					<span>Nicht eingerichtet</span>
				{/if}
			</div>
			<div class="small opacity-75">
				Zuletzt geprüft: {watchLastCheckedAt ? formatDateTime(watchLastCheckedAt) : 'noch nie'}
			</div>
			<div class="small opacity-75 mb-3">{watchUploadCount} Scans automatisch hochgeladen</div>
			<div class="d-flex flex-wrap gap-2">
				<button
					type="button"
					class="btn btn-accent btn-sm"
					onclick={scanNow}
					disabled={scanning || (!watchFolderName && !hasDirectoryHandle && fallbackFiles.length === 0)}
				>
					{scanning ? 'Prüfe …' : 'Jetzt prüfen'}
				</button>
				<button
					type="button"
					class="btn btn-on-dark btn-sm"
					onclick={toggleWatchActive}
					disabled={scanning || !watchFolderName}
				>
					{watchActive ? 'Pausieren' : 'Fortsetzen'}
				</button>
			</div>
		</div>

		<div class="la-card">
			<div class="d-flex justify-content-between align-items-center mb-2">
				<h2 class="h5 fw-bold mb-0">Ordner wählen / ändern</h2>
			</div>
			<p class="small mb-3">
				Wähle einen lokalen Ordner, aus dem neue PDF-Scans automatisch hochgeladen werden.
			</p>
			<input
				bind:this={fallbackInput}
				type="file"
				class="d-none"
				webkitdirectory
				multiple
				accept="application/pdf"
				onchange={handleFallbackChange}
			/>
			<button type="button" class="btn btn-primary mb-2" onclick={chooseFolder} disabled={scanning}>
				Ordner wählen
			</button>
			<p class="la-muted small mb-0">
				Nutzt die File System Access API (mit Ordnerauswahl-Fallback für andere Browser).
			</p>

			{#if watchMessage}
				<div class="alert alert-success mt-3 mb-0" role="alert">{watchMessage}</div>
			{/if}
			{#if watchError}
				<div class="alert alert-danger mt-3 mb-0" role="alert">{watchError}</div>
			{/if}
			{#if form?.watchError}
				<div class="alert alert-danger mt-3 mb-0" role="alert">{form.watchError}</div>
			{/if}
		</div>
	</div>
</div>
