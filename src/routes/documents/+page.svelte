<script>
	import { enhance } from '$app/forms';
	import StatusBadge from '#lib/components/StatusBadge.svelte';
	import DemoBadge from '#lib/components/DemoBadge.svelte';
	import { categoryTabs } from '#lib/dummy.js';
	import { formatDateTime, formatSizeMb } from '#lib/format.js';

	let { data } = $props();
	let { user, documents, currentPage, pageSize, nrOfPages, filters, unsupported, loadError } =
		$derived(data);

	function pageHref(targetPage = 1) {
		const params = new URLSearchParams({
			pageNumber: String(targetPage),
			pageSize: String(pageSize)
		});
		if (filters?.state) params.set('state', filters.state);
		if (filters?.min !== '' && filters?.min != null) params.set('min', String(filters.min));
		return `/documents?${params.toString()}`;
	}
</script>

<div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
	<h1 class="h3 fw-bold mb-0">Dokumente</h1>
	<a href="/documents/new" class="btn btn-primary">Dokument hochladen</a>
</div>

{#if loadError}
	<div class="alert alert-danger" role="alert">{loadError}</div>
{/if}

{#if unsupported && unsupported.length > 0}
	<div class="alert alert-info" role="status">
		Der Filter «{unsupported.join(', ')}» wird vom Backend noch nicht unterstützt (Demo) und hat
		keine Wirkung.
	</div>
{/if}

<form method="GET" class="la-card mb-3">
	<div class="row g-2 align-items-end">
		<div class="col-12 col-sm-5 col-md-4">
			<label for="filter-state" class="form-label small fw-semibold mb-1">Status</label>
			<select id="filter-state" name="state" class="form-select" value={filters?.state ?? ''}>
				<option value="">Alle Status</option>
				<option value="UPLOADED">Hochgeladen</option>
				<option value="PROCESSING">In Verarbeitung</option>
				<option value="COMPLETED">Abgeschlossen</option>
				<option value="FAILED">Fehlgeschlagen</option>
			</select>
		</div>
		<div class="col-12 col-sm-4 col-md-3">
			<label for="filter-min" class="form-label small fw-semibold mb-1">Min. Grösse (MB)</label>
			<input
				id="filter-min"
				type="number"
				step="0.1"
				min="0"
				name="min"
				class="form-control"
				placeholder="Min. Grösse (MB)"
				value={filters?.min ?? ''}
			/>
		</div>
		<div class="col-12 col-sm-auto d-flex gap-2">
			<button type="submit" class="btn btn-primary">Filtern</button>
			<a href="/documents" class="btn btn-secondary">Zurücksetzen</a>
		</div>
	</div>
</form>

<div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
	<div class="d-flex align-items-center flex-wrap gap-2">
		{#each categoryTabs as tab, idx}
			<button
				type="button"
				class="btn btn-sm {idx === 0 ? 'btn-primary' : 'btn-secondary'}"
				disabled
				title="Folgt in einem späteren Issue"
			>
				{tab.label} ({tab.count})
			</button>
		{/each}
		<DemoBadge />
	</div>

	<div class="d-flex align-items-center gap-2">
		<DemoBadge />
		<select
			class="form-select form-select-sm w-auto"
			disabled
			title="Folgt in einem späteren Issue"
			aria-label="Sortierung"
		>
			<option>Neueste zuerst</option>
			<option>Älteste zuerst</option>
			<option>Titel A-Z</option>
			<option>Dateigrösse</option>
		</select>
	</div>
</div>

{#if documents.length === 0}
	<div class="la-card text-center py-5">
		<p class="la-muted mb-3">Noch keine Dokumente vorhanden.</p>
		<a href="/documents/new" class="btn btn-primary">Dokument hochladen</a>
	</div>
{:else}
	<div class="la-card p-0 overflow-hidden mb-3">
		<div class="table-responsive">
			<table class="table align-middle">
				<thead>
					<tr>
						<th scope="col">Titel</th>
						<th scope="col">Kategorie</th>
						<th scope="col">Grösse</th>
						<th scope="col">Erstellt</th>
						<th scope="col">Status</th>
						<th scope="col">Besitzer</th>
						<th scope="col">Aktionen</th>
						<th scope="col" aria-label="Details"></th>
					</tr>
				</thead>
				<tbody>
					{#each documents as doc}
						<tr>
							<td>
								<a href="/documents/{doc.id}" class="fw-semibold text-decoration-none text-reset">
									{doc.generatedTitle || doc.originalFilename}
								</a>
								<div class="la-muted small">{doc.originalFilename}</div>
							</td>
							<td>{doc.category || '–'}</td>
							<td class="text-nowrap">{formatSizeMb(doc.fileSizeMb)}</td>
							<td class="text-nowrap">{formatDateTime(doc.createdAt)}</td>
							<td>
								<StatusBadge state={doc.state} aiAnalyzed={doc.aiAnalyzed} />
							</td>
							<td>
								<span class="la-muted small">{doc.ownerAuth0Id || ''}</span>
							</td>
							<td>
								<div class="d-flex align-items-center flex-wrap gap-1">
									{#if doc.state === 'COMPLETED'}
										<span class="la-badge la-badge-muted">Done</span>
									{:else if doc.state === 'PROCESSING'}
										<span class="la-badge la-badge-muted">Assigned</span>
										{#if user && doc.ownerAuth0Id === user.email}
											<form method="POST" action="?/completeMyDocument" use:enhance class="d-inline">
												<input type="hidden" name="documentId" value={doc.id} />
												<button type="submit" class="btn btn-primary btn-sm">
													Complete Document
												</button>
											</form>
										{/if}
									{:else if !doc.ownerAuth0Id}
										<form method="POST" action="?/assignToMe" use:enhance class="d-inline">
											<input type="hidden" name="documentId" value={doc.id} />
											<button type="submit" class="btn btn-primary btn-sm">Assign to me</button>
										</form>
									{/if}
									<a
										href="/documents/{doc.id}/download"
										class="btn btn-secondary btn-sm"
										download
										data-sveltekit-reload
										title="Original herunterladen"
									>
										Herunterladen
									</a>
								</div>
							</td>
							<td class="text-end">
								<a
									href="/documents/{doc.id}"
									class="btn btn-secondary btn-sm"
									aria-label="Dokument öffnen"
								>
									›
								</a>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</div>
{/if}

{#if nrOfPages > 0}
	<nav aria-label="Seitennavigation">
		<ul class="pagination">
			{#each Array(nrOfPages) as _, i}
				<li class="page-item">
					<a class="page-link" class:active={currentPage == i + 1} href={pageHref(i + 1)}>
						{i + 1}
					</a>
				</li>
			{/each}
		</ul>
	</nav>
{/if}