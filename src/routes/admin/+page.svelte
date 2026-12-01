<script>
	import { enhance } from '$app/forms';
	import StatusBadge from '#lib/components/StatusBadge.svelte';

	let { data, form } = $props();
	let { user, isAuthenticated, allDocuments, stats, selectedState, loadError } = $derived(data);
</script>

{#if isAuthenticated && user.user_roles && user.user_roles.includes('admin')}
	<h1 class="h3 fw-bold mb-4">Administration</h1>

	{#if loadError}
		<div class="alert alert-danger" role="alert">{loadError}</div>
	{/if}

	{#if form?.success}
		<div class="alert alert-success" role="alert">{form.success}</div>
	{/if}

	{#if form?.error}
		<div class="alert alert-danger" role="alert">{form.error}</div>
	{/if}

	<div class="row g-3 mb-4">
		{#each Object.entries(stats ?? {}) as [state, count]}
			<div class="col-6 col-lg-3">
				<div class="la-card h-100">
					<div class="mb-2">
						<StatusBadge {state} />
					</div>
					<div class="la-kpi-value">{count}</div>
				</div>
			</div>
		{/each}
	</div>

	<form method="GET" class="la-card mb-3">
		<div class="row g-2 align-items-end">
			<div class="col-12 col-sm-6 col-md-4">
				<label for="admin-state" class="form-label small fw-semibold mb-1">Status</label>
				<select id="admin-state" name="state" class="form-select" value={selectedState ?? ''}>
					<option value="">Alle</option>
					<option value="UPLOADED">UPLOADED</option>
					<option value="PROCESSING">PROCESSING</option>
					<option value="COMPLETED">COMPLETED</option>
					<option value="FAILED">FAILED</option>
				</select>
			</div>
			<div class="col-12 col-sm-auto d-flex gap-2">
				<button type="submit" class="btn btn-primary">Filtern</button>
				{#if selectedState}
					<a href="/admin" class="btn btn-secondary">Zurücksetzen</a>
				{/if}
			</div>
		</div>
	</form>

	<div class="la-card p-0 overflow-hidden">
		<div class="table-responsive">
			<table class="table align-middle">
				<thead>
					<tr>
						<th scope="col">Owner</th>
						<th scope="col">Dateiname</th>
						<th scope="col">Titel</th>
						<th scope="col">Status</th>
						<th scope="col">Aktionen</th>
					</tr>
				</thead>
				<tbody>
					{#each allDocuments as doc}
						<tr>
							<td class="la-muted small">{doc.ownerAuth0Id || '–'}</td>
							<td>{doc.originalFilename}</td>
							<td>
								<a href="/documents/{doc.id}" class="text-decoration-none text-reset fw-semibold">
									{doc.generatedTitle || '–'}
								</a>
							</td>
							<td>
								<StatusBadge state={doc.state} aiAnalyzed={doc.aiAnalyzed} />
							</td>
							<td>
								<div class="d-flex flex-wrap align-items-center gap-2">
									<form method="POST" use:enhance class="d-flex flex-wrap align-items-center gap-1">
										<input type="hidden" name="documentId" value={doc.id} />
										<input
											type="email"
											name="userEmail"
											class="form-control form-control-sm"
											style="width: 190px;"
											placeholder="E-Mail"
											value={doc.ownerAuth0Id ?? ''}
											aria-label="Benutzer-E-Mail"
										/>
										<button type="submit" formaction="?/assign" class="btn btn-secondary btn-sm">
											Zuweisen
										</button>
										<button type="submit" formaction="?/complete" class="btn btn-primary btn-sm">
											Abschliessen
										</button>
									</form>
									<form
										method="POST"
										action="?/deleteDocument"
										use:enhance
										onsubmit={(event) => {
											if (!window.confirm('Dokument wirklich löschen?')) {
												event.preventDefault();
											}
										}}
									>
										<input type="hidden" name="documentId" value={doc.id} />
										<button type="submit" class="btn btn-outline-danger btn-sm">Löschen</button>
									</form>
								</div>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</div>
{:else}
	<div class="la-card">
		<p class="mb-0">Zugriff verweigert. Diese Seite ist nur für Administratoren sichtbar.</p>
	</div>
{/if}