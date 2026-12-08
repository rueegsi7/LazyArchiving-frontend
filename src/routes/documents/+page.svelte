<script>
	import { enhance } from '$app/forms';
	import StatusBadge from '#lib/components/StatusBadge.svelte';
	import { formatDateTime, formatSizeMb } from '#lib/format.js';

	let { data } = $props();
	let { user, documents, currentPage, pageSize, nrOfPages, categoryCounts, filters, loadError } =
		$derived(data);

	const baseCategories = ['Rechnung', 'Vertrag', 'Versicherung'];

	let categoryList = $derived.by(() => {
		const counts = categoryCounts ?? {};
		const extra = Object.keys(counts).filter(
			(k) => k && k !== 'Alle' && !baseCategories.includes(k)
		);
		const allCount =
			typeof counts.Alle === 'number'
				? counts.Alle
				: Object.values(counts).reduce((sum, v) => sum + (Number(v) || 0), 0);
		return [
			{ label: 'Alle', value: '', count: allCount },
			...[...baseCategories, ...extra].map((cat) => ({
				label: cat,
				value: cat,
				count: Number(counts[cat] ?? 0)
			}))
		];
	});

	function buildHref(overrides = {}) {
		const next = {
			pageNumber: currentPage,
			pageSize,
			q: filters?.q ?? '',
			category: filters?.category ?? '',
			folderPath: filters?.folderPath ?? '',
			state: filters?.state ?? '',
			min: filters?.min ?? '',
			sort: filters?.sort ?? 'newest',
			...overrides
		};
		const params = new URLSearchParams({
			pageNumber: String(next.pageNumber),
			pageSize: String(next.pageSize)
		});
		if (next.q) params.set('q', next.q);
		if (next.category) params.set('category', next.category);
		if (next.folderPath) params.set('folderPath', next.folderPath);
		if (next.state) params.set('state', next.state);
		if (next.min !== '' && next.min != null) params.set('min', String(next.min));
		if (next.sort && next.sort !== 'newest') params.set('sort', next.sort);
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

<form method="GET" class="la-card mb-3">
	{#if filters?.q}<input type="hidden" name="q" value={filters.q} />{/if}
	{#if filters?.category}<input type="hidden" name="category" value={filters.category} />{/if}
	{#if filters?.folderPath}<input type="hidden" name="folderPath" value={filters.folderPath} />{/if}
	{#if filters?.sort && filters.sort !== 'newest'}
		<input type="hidden" name="sort" value={filters.sort} />
	{/if}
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

{#if filters?.q || filters?.folderPath}
	<div class="d-flex align-items-center flex-wrap gap-2 mb-3">
		{#if filters?.q}
			<span class="la-badge la-badge-info d-inline-flex align-items-center gap-2">
				<span>Suche: «{filters.q}»</span>
				<a
					href={buildHref({ q: '', pageNumber: 1 })}
					class="text-decoration-none text-reset fw-bold"
					aria-label="Suche zurücksetzen"
				>
					×
				</a>
			</span>
		{/if}
		{#if filters?.folderPath}
			<span class="la-badge la-badge-info d-inline-flex align-items-center gap-2">
				<span>Ordner: {filters.folderPath}</span>
				<a
					href={buildHref({ folderPath: '', pageNumber: 1 })}
					class="text-decoration-none text-reset fw-bold"
					aria-label="Ordnerfilter zurücksetzen"
				>
					×
				</a>
			</span>
		{/if}
	</div>
{/if}

<div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
	<div class="d-flex align-items-center flex-wrap gap-2">
		{#each categoryList as tab}
			<a
				href={buildHref({ category: tab.value, pageNumber: 1 })}
				class="btn btn-sm {(filters?.category ?? '') === tab.value
					? 'btn-primary'
					: 'btn-secondary'}"
			>
				{tab.label} ({tab.count})
			</a>
		{/each}
	</div>

	<form method="GET" class="d-flex align-items-center gap-2">
		{#if filters?.q}<input type="hidden" name="q" value={filters.q} />{/if}
		{#if filters?.category}<input type="hidden" name="category" value={filters.category} />{/if}
		{#if filters?.folderPath}<input type="hidden" name="folderPath" value={filters.folderPath} />{/if}
		{#if filters?.state}<input type="hidden" name="state" value={filters.state} />{/if}
		{#if filters?.min !== '' && filters?.min != null}
			<input type="hidden" name="min" value={filters.min} />
		{/if}
		<select
			name="sort"
			class="form-select form-select-sm w-auto"
			aria-label="Sortierung"
			value={filters?.sort ?? 'newest'}
			onchange={(event) => event.currentTarget.form?.requestSubmit()}
		>
			<option value="newest">Neueste zuerst</option>
			<option value="oldest">Älteste zuerst</option>
			<option value="title">Titel A-Z</option>
			<option value="size">Dateigrösse</option>
		</select>
	</form>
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
					<a
						class="page-link"
						class:active={currentPage == i + 1}
						href={buildHref({ pageNumber: i + 1 })}
					>
						{i + 1}
					</a>
				</li>
			{/each}
		</ul>
	</nav>
{/if}