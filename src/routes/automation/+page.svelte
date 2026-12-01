<script>
	import DemoNotice from '#lib/components/DemoNotice.svelte';
	import DemoBadge from '#lib/components/DemoBadge.svelte';
	import { dummyRules, placeholders, placeholderSamples } from '#lib/dummy.js';

	let selectedRule = $state({ ...dummyRules[0] });
	let activeField = $state('namePattern');
	const sampleMap = new Map(Object.entries(placeholderSamples));

	function createEmptyRule() {
		selectedRule = {
			id: '',
			name: '',
			targetCategory: '',
			namePattern: '',
			folderPathPattern: '',
			active: true,
			priority: 1
		};
	}

	function selectRule(rule = dummyRules[0]) {
		selectedRule = { ...rule };
	}

	function insertPlaceholder(placeholder = '') {
		if (activeField === 'folderPathPattern') {
			selectedRule.folderPathPattern = `${selectedRule.folderPathPattern || ''}${placeholder}`;
		} else {
			selectedRule.namePattern = `${selectedRule.namePattern || ''}${placeholder}`;
		}
	}

	function renderPreview(pattern = '') {
		return pattern.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, key) => sampleMap.get(key) ?? match);
	}

	let previewFilename = $derived(renderPreview(selectedRule.namePattern));
	let previewFolder = $derived(renderPreview(selectedRule.folderPathPattern));
</script>

<DemoNotice />

<div class="mb-4">
	<h1 class="h3 fw-bold mb-1">Automatisierung</h1>
	<p class="la-muted mb-0">Benennungsregeln für deine Ablage.</p>
</div>

<div class="row g-4">
	<div class="col-lg-7 d-flex flex-column gap-4">
		<div class="la-card">
			<div class="d-flex justify-content-between align-items-center mb-3">
				<div class="d-flex align-items-center gap-2">
					<h2 class="h5 fw-bold mb-0">Aktive Benennungsregeln</h2>
					<DemoBadge />
				</div>
				<button type="button" class="btn btn-secondary btn-sm" onclick={createEmptyRule}>
					Neue Regel
				</button>
			</div>

			<div class="d-flex flex-column">
				{#each dummyRules as rule, index}
					<div
						class="d-flex align-items-center justify-content-between gap-3 py-3 {index <
						dummyRules.length - 1
							? 'border-bottom'
							: ''}"
					>
						<div class="min-w-0">
							<div class="d-flex align-items-center gap-2 mb-1">
								<span class="fw-bold">{rule.name}</span>
								<span class="la-badge {rule.active ? 'la-badge-success' : 'la-badge-muted'}">
									{rule.active ? 'Aktiv' : 'Inaktiv'}
								</span>
							</div>
							<div class="small la-muted text-truncate">
								<code>{rule.namePattern}</code> · <code>{rule.folderPathPattern}</code>
							</div>
						</div>
						<button
							type="button"
							class="btn btn-secondary btn-sm"
							aria-label="Regel laden"
							onclick={() => selectRule(rule)}
						>
							&gt;
						</button>
					</div>
				{/each}
			</div>
		</div>

		<div class="la-card">
			<div class="d-flex align-items-center gap-2 mb-3">
				<h2 class="h5 fw-bold mb-0">Regel bearbeiten</h2>
				<DemoBadge />
			</div>

			<div class="row g-3">
				<div class="col-sm-6">
					<label for="rule-name" class="form-label small fw-semibold mb-1">Name</label>
					<input id="rule-name" type="text" class="form-control" bind:value={selectedRule.name} />
				</div>
				<div class="col-sm-6">
					<label for="rule-category" class="form-label small fw-semibold mb-1">Kategorie</label>
					<input
						id="rule-category"
						type="text"
						class="form-control"
						bind:value={selectedRule.targetCategory}
					/>
				</div>
				<div class="col-12">
					<label for="rule-name-pattern" class="form-label small fw-semibold mb-1">
						Namensmuster
					</label>
					<input
						id="rule-name-pattern"
						type="text"
						class="form-control"
						bind:value={selectedRule.namePattern}
						onfocus={() => (activeField = 'namePattern')}
					/>
				</div>
				<div class="col-12">
					<label for="rule-folder-pattern" class="form-label small fw-semibold mb-1">
						Ordnerpfad-Muster
					</label>
					<input
						id="rule-folder-pattern"
						type="text"
						class="form-control"
						bind:value={selectedRule.folderPathPattern}
						onfocus={() => (activeField = 'folderPathPattern')}
					/>
				</div>
				<div class="col-sm-4">
					<label for="rule-priority" class="form-label small fw-semibold mb-1">Priorität</label>
					<input
						id="rule-priority"
						type="number"
						min="1"
						class="form-control"
						bind:value={selectedRule.priority}
					/>
				</div>
				<div class="col-sm-8 d-flex align-items-end">
					<label class="form-check-label d-inline-flex align-items-center gap-2 pb-2">
						<input
							type="checkbox"
							class="form-check-input"
							bind:checked={selectedRule.active}
						/>
						<span>Aktiv</span>
					</label>
				</div>
			</div>

			<div class="mt-3 p-3 rounded border small">
				<div class="la-eyebrow mb-1">Live-Vorschau</div>
				<div><span class="la-muted">Dateiname:</span> <code>{previewFilename || '–'}</code></div>
				<div><span class="la-muted">Ordner:</span> <code>{previewFolder || '–'}</code></div>
			</div>

			<div class="d-flex gap-2 mt-3">
				<button
					type="button"
					class="btn btn-primary"
					disabled
					title="Folgt in einem späteren Issue"
				>
					Speichern
				</button>
				<button
					type="button"
					class="btn btn-outline-danger"
					disabled
					title="Folgt in einem späteren Issue"
				>
					Löschen
				</button>
			</div>
		</div>
	</div>

	<div class="col-lg-5">
		<div class="la-card">
			<div class="d-flex align-items-center gap-2 mb-2">
				<h2 class="h5 fw-bold mb-0">Verfügbare Platzhalter</h2>
				<DemoBadge />
			</div>
			<p class="la-muted small mb-3">
				Klicke auf einen Platzhalter, um ihn in das aktive Feld einzufügen.
			</p>
			<div class="d-flex flex-wrap gap-2">
				{#each placeholders as placeholder}
					<button
						type="button"
						class="la-chip"
						onmousedown={(event) => event.preventDefault()}
						onclick={() => insertPlaceholder(placeholder)}
					>
						{placeholder}
					</button>
				{/each}
			</div>
		</div>
	</div>
</div>
