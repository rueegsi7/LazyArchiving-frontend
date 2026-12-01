<script>
    import 'bootstrap/dist/css/bootstrap.min.css';
    import '#lib/styles/theme.css';
    import { page } from '$app/state';
    import DocumentChat from '#lib/DocumentChat.svelte';

    let { data, children } = $props();
    let { user, isAuthenticated } = $derived(data);
    let showChat = $derived(
        isAuthenticated &&
        page.url.pathname !== '/login' &&
        page.url.pathname !== '/signup' &&
        !page.url.pathname.startsWith('/login/') &&
        !page.url.pathname.startsWith('/signup/')
    );
</script>

<nav class="navbar navbar-expand-lg bg-light" style="padding: 1rem; border-bottom: 1px solid #ddd; display: flex; justify-content: space-between;">
    <div style="display: flex; gap: 1rem; align-items: center;">
        <a class="navbar-brand" href="/" style="font-weight: bold; text-decoration: none;">LazyArchiving</a>
        
        {#if isAuthenticated}
    <li class="nav-item">
        <a class="nav-link" href="/documents">My Documents</a>
    </li>
    <li class="nav-item">
        <a class="nav-link" href="/account">Account</a>
    </li>
{/if}

{#if isAuthenticated && user.user_roles && user.user_roles.includes("admin")}
    <li class="nav-item">
        <a class="nav-link" href="/admin">Admin Dashboard</a>
    </li>
{/if}
    </div>

    <div class="d-flex" style="display: flex; gap: 0.5rem; align-items: center;">
        {#if isAuthenticated}
            <span class="navbar-text me-2">{user.name}</span>
            <form method="POST" action="/logout" style="display: inline;">
                <button type="submit" class="btn btn-primary">Log Out</button>
            </form>
        {:else}
            <a href="/login" class="btn btn-primary me-2">Login</a>
            <a href="/signup" class="btn btn-outline-primary">Sign Up</a>
        {/if}
    </div>
</nav>

<div class="container mt-3">
    {@render children()}
</div>

{#if showChat}
    <DocumentChat />
{/if}