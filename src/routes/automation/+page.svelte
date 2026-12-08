<script>
	import { enhance } from '$app/forms';
	import { placeholderSamples } from '#lib/dummy.js';

	let { data, form } = $props();
	let rules = $derived(data.rules ?? []);
	let placeholders = $derived(data.placeholders ?? []);
	let loadError = $derived(data.loadError);

	const emptyRule = () => ({
		id: '',
		name: '',
		targetCategory: '',
		namePattern: '{datum}_{anbieter}_{betrag}',
		folderPathPattern: '/{jahr}/{kategorie}',
		active: true,
		priority: 1
	});

	let selectedRule = $state(emptyRule());
	let activeField = $state('namePattern');
	const sampleMap = new Map(Object.entries(placeholderSamples));

	function createEmptyRule() {
		selectedRule = emptyRule();
	}

	function selectRule(rule = emptyRule()) {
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

<div class="mb-4">
	<h1 class="h3 fw-bold mb-1">Automatisierung</h1>
	<p class="la-muted mb-0">Benennungsregeln für deine Ablage.</p>
</div>

{#if loadError}
	<div class="alert alert-danger mb-3" role="alert">{loadError}</div>
{/if}
{#if form?.error}
	<div class="alert alert-danger mb-3" role="alert">{form.error}</div>
{/if}
{#if form?.success}
	<div class="alert alert-success mb-3" role="alert">{form.success}</div>
{/if}

<div class="row g-4">
	<div class="col-lg-7 d-flex flex-column gap-4">
		<div class="la-card">
			<div class="d-flex justify-content-between align-items-center mb-3">
				<h2 class="h5 fw-bold mb-0">Aktive Benennungsregeln</h2>
				<button type="button" class="btn btn-secondary btn-sm" onclick={createEmptyRule}>
					+ Neue Regel
				</button>
			</div>

			{#if rules.length === 0}
				<p class="la-muted small mb-0">
					Noch keine eigenen Benennungsregeln vorhanden. Erstelle rechts unten deine erste Regel.
				</p>
			{:else}
				<div class="d-flex flex-column">
					{#each rules as rule, index}
						<div
							class="d-flex align-items-center justify-content-between gap-3 py-3 {index <
							rules.length - 1
								? 'border-bottom'
								: ''}"
						>
							<div class="min-w-0">
								<div class="d-flex align-items-center gap-2 mb-1">
									<span class="fw-bold">{rule.name}</span>
									{#if rule.targetCategory}
										<span class="la-badge la-badge-muted">{rule.targetCategory}</span>
									{/if}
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
								aria-label="Regel bearbeiten"
								onclick={() => selectRule(rule)}
							>
								Bearbeiten
							</button>
						</div>
					{/each}
				</div>
			{/if}
		</div>

		<div class="la-card">
			<h2 class="h5 fw-bold mb-3">
				{selectedRule.id ? 'Regel bearbeiten' : 'Neue Regel erstellen'}
			</h2>

			<form method="POST" action="?/save" use:enhance>
				<input type="hidden" name="id" value={selectedRule.id || ''} />

				<div class="row g-3">
					<div class="col-sm-6">
						<label for="rule-name" class="form-label small fw-semibold mb-1">Name *</label>
						<input
							id="rule-name"
							name="name"
							type="text"
							class="form-control"
							required
							placeholder="z.B. Rechnungen Standard"
							bind:value={selectedRule.name}
						/>
					</div>
					<div class="col-sm-6">
						<label for="rule-category" class="form-label small fw-semibold mb-1">
							Ziel-Kategorie (leer = alle)
						</label>
						<input
							id="rule-category"
							name="targetCategory"
							type="text"
							class="form-control"
							placeholder="z.B. Rechnung, Vertrag, Versicherung"
							bind:value={selectedRule.targetCategory}
						/>
					</div>
					<div class="col-12">
						<label for="rule-name-pattern" class="form-label small fw-semibold mb-1">
							Namensmuster *
						</label>
						<input
							id="rule-name-pattern"
							name="namePattern"
							type="text"
							class="form-control"
							required
							bind:value={selectedRule.namePattern}
							onfocus={() => (activeField = 'namePattern')}
						/>
					</div>
					<div class="col-12">
						<label for="rule-folder-pattern" class="form-label small fw-semibold mb-1">
							Ordnerpfad-Muster *
						</label>
						<input
							id="rule-folder-pattern"
							name="folderPathPattern"
							type="text"
							class="form-control"
							required
							bind:value={selectedRule.folderPathPattern}
							onfocus={() => (activeField = 'folderPathPattern')}
						/>
					</div>
					<div class="col-sm-4">
						<label for="rule-priority" class="form-label small fw-semibold mb-1">Priorität</label>
						<input
							id="rule-priority"
							name="priority"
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
								name="active"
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
					<button type="submit" class="btn btn-primary">
						{selectedRule.id ? 'Änderungen speichern' : 'Regel erstellen'}
					</button>
					{#if selectedRule.id}
						<button type="button" class="btn btn-secondary" onclick={createEmptyRule}>
							Abbrechen
						</button>
					{/if}
				</div>
			</form>

			{#if selectedRule.id}
				<form
					method="POST"
					action="?/delete"
					use:enhance={() => {
						return async ({ update }) => {
							await update();
							createEmptyRule();
						};
					}}
					class="mt-2"
				>
					<input type="hidden" name="id" value={selectedRule.id} />
					<button type="submit" class="btn btn-outline-danger btn-sm">
						Ausgewählte Regel löschen
					</button>
				</form>
			{/if}
		</div>
	</div>

	<div class="col-lg-5">
		<div class="la-card">
			<h2 class="h5 fw-bold mb-2">Verfügbare Platzhalter</h2>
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
