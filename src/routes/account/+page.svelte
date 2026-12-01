<script>
	import DemoBadge from '#lib/components/DemoBadge.svelte';
	import { quota } from '#lib/dummy.js';
	import { initials } from '#lib/format.js';

	let { data } = $props();
	let { user, isAuthenticated } = $derived(data);
	let quotaPercent = $derived(Math.min(100, Math.round((quota.used / quota.limit) * 100)));
</script>

<h1 class="h3 fw-bold mb-4">Konto</h1>

{#if isAuthenticated}
	<div class="row g-4">
		<div class="col-lg-6">
			<div class="la-card h-100">
				<h2 class="h5 fw-bold mb-3">Profil</h2>
				<div class="d-flex align-items-center gap-3 mb-4">
					{#if user.picture}
						<img src={user.picture} alt="Profilbild" class="la-avatar la-avatar-lg" />
					{:else}
						<span class="la-avatar la-avatar-lg">{initials(user.name || user.email)}</span>
					{/if}
					<div>
						<div class="fw-bold fs-5">{user.name || 'Benutzer'}</div>
						<div class="la-muted">{user.email || ''}</div>
					</div>
				</div>

				<dl class="row mb-0 small">
					{#if user.nickname}
						<dt class="col-sm-4 la-muted">Nickname</dt>
						<dd class="col-sm-8">{user.nickname}</dd>
					{/if}
					{#if user.given_name}
						<dt class="col-sm-4 la-muted">Vorname</dt>
						<dd class="col-sm-8">{user.given_name}</dd>
					{/if}
					{#if user.family_name}
						<dt class="col-sm-4 la-muted">Nachname</dt>
						<dd class="col-sm-8">{user.family_name}</dd>
					{/if}
					{#if user.user_roles && user.user_roles.length > 0}
						<dt class="col-sm-4 la-muted">Rollen</dt>
						<dd class="col-sm-8 d-flex flex-wrap gap-1 mb-0">
							{#each user.user_roles as role}
								<span class="la-badge la-badge-info">{role}</span>
							{/each}
						</dd>
					{/if}
				</dl>
			</div>
		</div>

		<div class="col-lg-6 d-flex flex-column gap-4">
			<div class="la-card">
				<div class="d-flex justify-content-between align-items-center mb-2">
					<h2 class="h5 fw-bold mb-0">KI-Kontingent</h2>
					<DemoBadge />
				</div>
				<p class="la-muted small mb-2">{quota.used} / {quota.limit}</p>
				<div class="la-progress">
					<div class="la-progress-bar" style="width: {quotaPercent}%"></div>
				</div>
			</div>

			<div class="la-card">
				<div class="d-flex justify-content-between align-items-center mb-3">
					<h2 class="h5 fw-bold mb-0">Gutschein einlösen</h2>
					<DemoBadge />
				</div>
				<div class="d-flex gap-2">
					<input
						type="text"
						class="form-control"
						placeholder="Gutscheincode"
						disabled
						title="Folgt in einem späteren Issue"
						aria-label="Gutscheincode"
					/>
					<button
						type="button"
						class="btn btn-primary"
						disabled
						title="Folgt in einem späteren Issue"
					>
						Einlösen
					</button>
				</div>
			</div>

			<div class="la-card d-flex justify-content-between align-items-center">
				<div>
					<h2 class="h5 fw-bold mb-1">Abmelden</h2>
					<p class="la-muted small mb-0">Beendet deine aktuelle Sitzung.</p>
				</div>
				<form method="POST" action="/logout">
					<button type="submit" class="btn btn-outline-primary">Abmelden</button>
				</form>
			</div>
		</div>
	</div>
{:else}
	<div class="la-card">
		<p class="mb-0">Nicht angemeldet</p>
	</div>
{/if}