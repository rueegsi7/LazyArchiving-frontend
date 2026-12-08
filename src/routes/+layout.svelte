<script>
	import 'bootstrap/dist/css/bootstrap.min.css';
	import '#lib/styles/theme.css';
	import { page } from '$app/state';
	import DocumentChat from '#lib/DocumentChat.svelte';
	import Sidebar from '#lib/components/Sidebar.svelte';
	import Topbar from '#lib/components/Topbar.svelte';

	let { data, children } = $props();
	let { user, isAuthenticated } = $derived(data);
	let pathname = $derived(page.url.pathname);
	let isAuthRoute = $derived(
		pathname === '/login' ||
			pathname === '/signup' ||
			pathname.startsWith('/login/') ||
			pathname.startsWith('/signup/')
	);
	let isGuestShare = $derived(pathname.startsWith('/share/'));
	let showShell = $derived(isAuthenticated && !isAuthRoute && !isGuestShare);
	let showChat = $derived(isAuthenticated && !isAuthRoute && !isGuestShare);
</script>

{#if showShell}
	<div class="la-shell">
		<Sidebar {user} accountSummary={data.accountSummary} />
		<div class="la-main">
			<Topbar />
			<main class="la-content">
				{@render children()}
			</main>
		</div>
	</div>
{:else if isGuestShare}
	{@render children()}
{:else}
	<header class="la-public-header d-flex justify-content-between align-items-center">
		<a href="/" class="d-flex align-items-center gap-2 text-decoration-none text-reset fw-bold">
			<span class="la-brand-mark">L</span>
			<span>LazyArchiving</span>
		</a>
		{#if !isAuthenticated}
			<div class="d-flex gap-2">
				<a href="/login" class="btn btn-primary">Login</a>
				<a href="/signup" class="btn btn-outline-primary">Sign Up</a>
			</div>
		{/if}
	</header>
	<div class="container mt-4">
		{@render children()}
	</div>
{/if}

{#if showChat}
	<DocumentChat />
{/if}