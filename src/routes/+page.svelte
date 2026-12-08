<script>
	import { enhance } from '$app/forms';
	import KpiCard from '#lib/components/KpiCard.svelte';
	import StatusBadge from '#lib/components/StatusBadge.svelte';
	import KebabMenu from '#lib/components/KebabMenu.svelte';
	import { formatDateTime, greeting } from '#lib/format.js';

	let { data, form } = $props();
	let isAuthenticated = $derived(data.isAuthenticated);
	let user = $derived(data.user ?? {});
	let stats = $derived(data.stats ?? { archived: 0, aiAnalyzed: 0, activeShares: 0, rules: 0 });
	let recent = $derived(data.recent ?? []);
	let loadError = $derived(data.loadError);
	let summary = $derived(data.summary ?? data.accountSummary);
	let connected = $derived(new Set(summary?.connectedIntegrations ?? []));
	let dateLabel = $derived(
		new Date().toLocaleDateString('de-CH', {
			weekday: 'long',
			day: 'numeric',
			month: 'long',
			year: 'numeric'
		})
	);
</script>

{#if isAuthenticated}
	<div class="d-flex justify-content-between align-items-end flex-wrap gap-3 mb-4">
		<div>
			<div class="la-eyebrow mb-1">{dateLabel}</div>
			<h1 class="h2 fw-bold mb-1">{greeting(new Date())}, {user.given_name ?? user.name}.</h1>
			<p class="la-muted mb-0">Hier ist der aktuelle Stand deines Archivs.</p>
		</div>
		<div class="d-flex align-items-center gap-2">
			<a href="/documents" class="text-decoration-none text-reset fw-semibold small">
				Letzte Aktivitäten &gt;
			</a>
		</div>
	</div>

	{#if loadError}
		<div class="alert alert-danger mb-4" role="alert">{loadError}</div>
	{/if}

	<div class="row g-3 mb-4">
		<div class="col-6 col-lg-3">
			<KpiCard label="ARCHIVIERT" value={stats.archived} href="/documents" />
		</div>
		<div class="col-6 col-lg-3">
			<KpiCard label="KI ANALYSIERT" value={stats.aiAnalyzed} href="/documents?state=COMPLETED" />
		</div>
		<div class="col-6 col-lg-3">
			<KpiCard label="AKTIVE FREIGABEN" value={stats.activeShares} href="/shares" />
		</div>
		<div class="col-6 col-lg-3">
			<KpiCard label="BENENNUNGSREGELN" value={stats.rules} href="/automation" />
		</div>
	</div>

	<section class="mb-4">
		<div class="d-flex align-items-center gap-2 mb-3">
			<h2 class="h5 fw-bold mb-0">Dateiablage – Verknüpfte Ablageorte</h2>
		</div>
		{#if form?.integrationError}
			<div class="alert alert-danger mb-3" role="alert">{form.integrationError}</div>
		{/if}
		<div class="row g-3">
			<div class="col-md-4">
				<div class="la-card h-100 d-flex flex-column justify-content-between gap-3">
					<div>
						<div class="d-flex justify-content-between align-items-center gap-2 mb-2">
							<span class="fw-semibold">{summary?.watchFolderName || 'Lokaler Auto-Upload'}</span>
							{#if summary?.watchFolderName && summary?.watchActive}
								<span class="la-badge la-badge-success">Aktiv überwacht</span>
							{:else if summary?.watchFolderName}
								<span class="la-badge la-badge-warning">Pausiert</span>
							{:else}
								<span class="la-badge la-badge-muted">Nicht eingerichtet</span>
							{/if}
						</div>
						<p class="la-muted small mb-0">Lokaler Ordner für automatischen Upload.</p>
					</div>
					<div>
						<a href="/storage" class="btn btn-secondary btn-sm">
							{summary?.watchFolderName ? 'Anderen Ordner wählen' : 'Ordner wählen'}
						</a>
					</div>
				</div>
			</div>
			<div class="col-md-4">
				<div class="la-card h-100 d-flex flex-column justify-content-between gap-3">
					<div>
						<div class="d-flex justify-content-between align-items-center gap-2 mb-2">
							<span class="fw-semibold">Microsoft OneDrive</span>
							{#if connected.has('ONEDRIVE')}
								<span class="la-badge la-badge-success">Verbunden</span>
							{:else}
								<span class="la-badge la-badge-muted">Nicht verbunden</span>
							{/if}
						</div>
						<p class="la-muted small mb-0">Dokumente importieren</p>
					</div>
					<div>
						<form method="POST" action="?/toggleIntegration" use:enhance>
							<input type="hidden" name="provider" value="ONEDRIVE" />
							<button
								type="submit"
								class="btn btn-sm {connected.has('ONEDRIVE')
									? 'btn-outline-danger'
									: 'btn-secondary'}"
							>
								{connected.has('ONEDRIVE') ? 'Trennen' : 'Verbinden'}
							</button>
						</form>
					</div>
				</div>
			</div>
			<div class="col-md-4">
				<div class="la-card h-100 d-flex flex-column justify-content-between gap-3">
					<div>
						<div class="d-flex justify-content-between align-items-center gap-2 mb-2">
							<span class="fw-semibold">Google Docs</span>
							{#if connected.has('GOOGLE_DOCS')}
								<span class="la-badge la-badge-success">Verbunden</span>
							{:else}
								<span class="la-badge la-badge-muted">Nicht verbunden</span>
							{/if}
						</div>
						<p class="la-muted small mb-0">Inhalte übernehmen</p>
					</div>
					<div>
						<form method="POST" action="?/toggleIntegration" use:enhance>
							<input type="hidden" name="provider" value="GOOGLE_DOCS" />
							<button
								type="submit"
								class="btn btn-sm {connected.has('GOOGLE_DOCS')
									? 'btn-outline-danger'
									: 'btn-secondary'}"
							>
								{connected.has('GOOGLE_DOCS') ? 'Trennen' : 'Verbinden'}
							</button>
						</form>
					</div>
				</div>
			</div>
		</div>
	</section>

	<section class="mb-4">
		<div class="d-flex align-items-center gap-2 mb-3">
			<h2 class="h5 fw-bold mb-0">Integrationen – Notizen weitergeben</h2>
		</div>
		<div class="row g-3">
			<div class="col-md-6">
				<div class="la-card h-100 d-flex justify-content-between align-items-center gap-3">
					<div>
						<div class="d-flex align-items-center gap-2 mb-1">
							<span class="fw-semibold">Google Docs</span>
							{#if connected.has('GOOGLE_DOCS')}
								<span class="la-badge la-badge-success">Verbunden</span>
							{/if}
						</div>
						<p class="la-muted small mb-0">
							KI-Zusammenfassungen und extrahierte Texte weitergeben.
						</p>
					</div>
					<form method="POST" action="?/toggleIntegration" use:enhance>
						<input type="hidden" name="provider" value="GOOGLE_DOCS" />
						<button
							type="submit"
							class="btn btn-sm text-nowrap {connected.has('GOOGLE_DOCS')
								? 'btn-outline-danger'
								: 'btn-secondary'}"
						>
							{connected.has('GOOGLE_DOCS') ? 'Trennen' : 'Verbinden'}
						</button>
					</form>
				</div>
			</div>
			<div class="col-md-6">
				<div class="la-card h-100 d-flex justify-content-between align-items-center gap-3">
					<div>
						<div class="d-flex align-items-center gap-2 mb-1">
							<span class="fw-semibold">Microsoft OneNote</span>
							{#if connected.has('ONENOTE')}
								<span class="la-badge la-badge-success">Verbunden</span>
							{/if}
						</div>
						<p class="la-muted small mb-0">
							KI-Zusammenfassungen und extrahierte Texte weitergeben.
						</p>
					</div>
					<form method="POST" action="?/toggleIntegration" use:enhance>
						<input type="hidden" name="provider" value="ONENOTE" />
						<button
							type="submit"
							class="btn btn-sm text-nowrap {connected.has('ONENOTE')
								? 'btn-outline-danger'
								: 'btn-secondary'}"
						>
							{connected.has('ONENOTE') ? 'Trennen' : 'Verbinden'}
						</button>
					</form>
				</div>
			</div>
		</div>
	</section>

	<section class="mb-4">
		<div class="d-flex justify-content-between align-items-center mb-3">
			<h2 class="h5 fw-bold mb-0">Zuletzt bearbeitet</h2>
			<a href="/documents" class="text-decoration-none text-reset fw-semibold small">Alle anzeigen</a>
		</div>

		{#if recent.length === 0}
			<div class="la-card text-center py-4">
				<p class="la-muted mb-0">Noch keine Dokumente – lade dein erstes hoch.</p>
			</div>
		{:else}
			<div class="la-card p-0">
				{#each recent as doc, index}
					<div
						class="d-flex align-items-center justify-content-between gap-3 p-3 {index <
						recent.length - 1
							? 'border-bottom'
							: ''}"
					>
						<div class="d-flex align-items-center gap-3 min-w-0">
							<span class="fs-5">📄</span>
							<div class="min-w-0">
								<a
									href="/documents/{doc.id}"
									class="fw-semibold text-decoration-none text-reset d-block text-truncate"
								>
									{doc.generatedTitle || doc.originalFilename}
								</a>
								<div class="la-muted small">
									{doc.category || 'Ohne Kategorie'} · {formatDateTime(doc.createdAt)}
								</div>
							</div>
						</div>
						<div class="d-flex align-items-center gap-2 flex-shrink-0">
							<StatusBadge state={doc.state} aiAnalyzed={doc.aiAnalyzed} />
							<KebabMenu
								items={[
									{ label: 'Öffnen', href: `/documents/${doc.id}` },
									{ label: 'Herunterladen', href: `/documents/${doc.id}/download` },
									{ label: 'Teilen', href: '/shares' },
									{
										label: 'Löschen',
										formAction: `/documents/${doc.id}?/delete`,
										confirm: 'Dokument wirklich löschen?',
										danger: true
									}
								]}
							/>
						</div>
					</div>
				{/each}
			</div>
		{/if}
	</section>

	<div class="la-card-dark d-flex justify-content-between align-items-center flex-wrap gap-3">
		<div>
			<div class="la-eyebrow mb-1">Schnellzugriff</div>
			<h2 class="h5 fw-bold mb-0">Was möchtest du tun?</h2>
		</div>
		<div class="d-flex flex-wrap gap-2">
			<a href="/documents/new" class="btn btn-accent">Dokument hochladen</a>
			<a href="/automation" class="btn btn-on-dark">Ablageregel erstellen</a>
			<a href="/shares" class="btn btn-on-dark">Sicher teilen</a>
		</div>
	</div>
{:else}
	<div class="row justify-content-center mt-5">
		<div class="col-md-6">
			<div class="la-card text-center p-4">
				<div class="la-eyebrow mb-2">Welcome to LazyArchiving</div>
				<h1 class="h4 fw-bold mb-2">Get Started</h1>
				<p class="la-muted mb-4">
					Please log in to access your account or sign up to create a new one.
				</p>
				<div class="d-flex justify-content-center gap-2">
					<a href="/login" class="btn btn-primary">Login</a>
					<a href="/signup" class="btn btn-outline-primary">Sign Up</a>
				</div>
			</div>
		</div>
	</div>
{/if}