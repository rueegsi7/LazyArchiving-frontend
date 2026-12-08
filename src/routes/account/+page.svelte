<script>
	import { enhance } from '$app/forms';
	import { initials } from '#lib/format.js';

	let { data, form } = $props();
	let { user, isAuthenticated } = $derived(data);
	let summary = $derived(data.summary ?? data.accountSummary);
	let quotaUsed = $derived(summary?.quotaUsed ?? 0);
	let quotaLimit = $derived(summary?.quotaLimit ?? 30);
	let quotaPercent = $derived(
		quotaLimit > 0 ? Math.min(100, Math.round((quotaUsed / quotaLimit) * 100)) : 0
	);
	let redeemedVouchers = $derived(
		summary?.redeemedVouchers ?? summary?.redeemedVoucherCodes ?? summary?.redeemedCodes ?? []
	);
</script>

<h1 class="h3 fw-bold mb-4">Konto</h1>

{#if data.loadError}
	<div class="alert alert-danger mb-4" role="alert">{data.loadError}</div>
{/if}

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
				</div>
				<p class="la-muted small mb-2">{quotaUsed} / {quotaLimit}</p>
				<div class="la-progress">
					<div class="la-progress-bar" style="width: {quotaPercent}%"></div>
				</div>
			</div>

			<div class="la-card">
				<div class="d-flex justify-content-between align-items-center mb-3">
					<h2 class="h5 fw-bold mb-0">Gutschein einlösen</h2>
				</div>
				<form method="POST" action="?/redeemVoucher" use:enhance class="d-flex gap-2">
					<input
						type="text"
						name="code"
						class="form-control"
						placeholder="z.B. FIVEBUCKS, LAZY10, PRO50"
						aria-label="Gutscheincode"
						required
					/>
					<button type="submit" class="btn btn-primary">Einlösen</button>
				</form>
				{#if form?.voucherSuccess}
					<div class="alert alert-success mt-3 mb-0" role="alert">{form.voucherSuccess}</div>
				{/if}
				{#if form?.voucherError}
					<div class="alert alert-danger mt-3 mb-0" role="alert">{form.voucherError}</div>
				{/if}
				{#if redeemedVouchers.length > 0}
					<div class="mt-3 pt-3 border-top">
						<div class="la-muted small mb-2">Bereits eingelöste Gutscheine:</div>
						<div class="d-flex flex-wrap gap-1">
							{#each redeemedVouchers as code}
								<span class="la-badge la-badge-success">{code}</span>
							{/each}
						</div>
					</div>
				{/if}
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