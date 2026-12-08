<script>
	import DemoNotice from '#lib/components/DemoNotice.svelte';
	import DemoBadge from '#lib/components/DemoBadge.svelte';
	import FolderNode from '#lib/components/FolderNode.svelte';

	let { data } = $props();
	let tree = $derived(data.tree ?? []);
	let loadError = $derived(data.loadError);
</script>

<DemoNotice />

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
			<div class="d-flex justify-content-between align-items-center mb-3">
				<h2 class="h5 fw-bold mb-0">Ordnerstruktur</h2>
				<button
					type="button"
					class="btn btn-secondary btn-sm"
					disabled
					title="Folgt in einem späteren Issue"
				>
					Ordner hinzufügen
				</button>
			</div>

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
				<DemoBadge />
			</div>
			<div class="fw-semibold mb-2">Scanner-Eingang</div>
			<div class="d-flex align-items-center gap-2 small mb-2">
				<span class="la-dot-success"></span>
				<span>Überwachung aktiv</span>
			</div>
			<div class="small opacity-75">Zuletzt geprüft: gerade eben</div>
			<div class="small opacity-75 mb-3">12 Scans automatisch hochgeladen</div>
			<div class="d-flex flex-wrap gap-2">
				<button
					type="button"
					class="btn btn-accent btn-sm"
					disabled
					title="Folgt in einem späteren Issue"
				>
					Jetzt prüfen
				</button>
				<button
					type="button"
					class="btn btn-on-dark btn-sm"
					disabled
					title="Folgt in einem späteren Issue"
				>
					Pausieren
				</button>
			</div>
		</div>

		<div class="la-card">
			<div class="d-flex justify-content-between align-items-center mb-2">
				<h2 class="h5 fw-bold mb-0">Ordner wählen / ändern</h2>
				<DemoBadge />
			</div>
			<p class="small mb-3">
				Wähle einen lokalen Ordner, aus dem neue Scans automatisch hochgeladen werden.
			</p>
			<button
				type="button"
				class="btn btn-primary mb-2"
				disabled
				title="Folgt in einem späteren Issue"
			>
				Ordner wählen
			</button>
			<p class="la-muted small mb-0">
				Benötigt einen Chromium-basierten Browser (File System Access API).
			</p>
		</div>
	</div>
</div>
