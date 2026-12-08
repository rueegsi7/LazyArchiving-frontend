<script>
	import { page } from '$app/state';
	import { initials } from '#lib/format.js';

	let { user = {}, accountSummary = null } = $props();

	let quotaUsed = $derived(accountSummary?.quotaUsed ?? 0);
	let quotaLimit = $derived(accountSummary?.quotaLimit ?? 30);
	let activeSharesCount = $derived(accountSummary?.activeSharesCount ?? 0);
	let quotaPercent = $derived(
		quotaLimit > 0 ? Math.min(100, Math.round((quotaUsed / quotaLimit) * 100)) : 0
	);
	let isAdmin = $derived(Boolean(user?.user_roles?.includes('admin')));
	let pathname = $derived(page.url.pathname);

	function isActive(href = '') {
		if (href === '/') return pathname === '/';
		return pathname === href || pathname.startsWith(href + '/');
	}
</script>

<aside class="la-sidebar">
	<a href="/" class="d-flex align-items-center gap-2 text-decoration-none text-reset mb-3">
		<span class="la-brand-mark">L</span>
		<div>
			<div class="fw-bold lh-sm">LazyArchiving</div>
			<div class="la-eyebrow">AI FILING ASSISTANT</div>
		</div>
	</a>

	<div class="la-eyebrow px-2 mt-1 mb-1">ARBEITSBEREICH</div>

	<nav class="d-flex flex-column gap-1" aria-label="Hauptnavigation">
		<a
			href="/"
			class="la-nav-link"
			class:active={isActive('/')}
			aria-current={isActive('/') ? 'page' : undefined}
		>
			<span>🏠</span>
			<span>Übersicht</span>
		</a>
		<a
			href="/documents"
			class="la-nav-link"
			class:active={isActive('/documents')}
			aria-current={isActive('/documents') ? 'page' : undefined}
		>
			<span>📄</span>
			<span>Dokumente</span>
		</a>
		<a
			href="/storage"
			class="la-nav-link"
			class:active={isActive('/storage')}
			aria-current={isActive('/storage') ? 'page' : undefined}
		>
			<span>📁</span>
			<span>Ablage &amp; Ordner</span>
		</a>
		<a
			href="/shares"
			class="la-nav-link"
			class:active={isActive('/shares')}
			aria-current={isActive('/shares') ? 'page' : undefined}
		>
			<span>🔗</span>
			<span>Freigaben</span>
			<span class="la-badge la-badge-muted ms-auto">{activeSharesCount}</span>
		</a>
		<a
			href="/automation"
			class="la-nav-link"
			class:active={isActive('/automation')}
			aria-current={isActive('/automation') ? 'page' : undefined}
		>
			<span>⚡</span>
			<span>Automatisierung</span>
		</a>
		{#if isAdmin}
			<a
				href="/admin"
				class="la-nav-link"
				class:active={isActive('/admin')}
				aria-current={isActive('/admin') ? 'page' : undefined}
			>
				<span>🛡</span>
				<span>Administration</span>
			</a>
		{/if}
	</nav>

	<div class="mt-auto pt-3 d-flex flex-column gap-3">
		<div class="la-card p-3">
			<div class="d-flex justify-content-between align-items-center mb-1">
				<span class="fw-semibold small">KI-Kontingent</span>
			</div>
			<p class="la-muted small mb-2">
				{quotaUsed} von {quotaLimit} Dokumenten analysiert.
			</p>
			<div class="la-progress">
				<div class="la-progress-bar" style="width: {quotaPercent}%"></div>
			</div>
		</div>

		<div class="d-flex flex-column gap-2 pt-2 border-top">
			<div class="d-flex align-items-center gap-2">
				<span class="la-avatar">{initials(user?.name || user?.email)}</span>
				<div class="min-w-0 flex-grow-1">
					<div class="fw-semibold small text-truncate">{user?.name || 'Benutzer'}</div>
					<div class="la-muted small text-truncate">{user?.email || ''}</div>
				</div>
				<a href="/account" class="btn btn-secondary btn-sm" aria-label="Konto">⚙</a>
			</div>
			<form method="POST" action="/logout">
				<button type="submit" class="btn btn-secondary btn-sm w-100">Abmelden</button>
			</form>
		</div>
	</div>
</aside>
