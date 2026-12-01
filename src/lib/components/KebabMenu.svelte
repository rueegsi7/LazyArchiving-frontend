<script>
	import { enhance } from '$app/forms';

	let { items = [] } = $props();
	let open = $state(false);
	let containerEl = $state();

	function handleWindowClick(event) {
		if (open && containerEl && !containerEl.contains(event.target)) {
			open = false;
		}
	}

	function handleWindowKeydown(event) {
		if (open && event.key === 'Escape') {
			open = false;
		}
	}
</script>

<svelte:window onclick={handleWindowClick} onkeydown={handleWindowKeydown} />

<div class="position-relative d-inline-block" bind:this={containerEl}>
	<button
		type="button"
		class="btn btn-secondary btn-sm"
		aria-label="Aktionen"
		aria-expanded={open}
		onclick={() => (open = !open)}
	>
		⋯
	</button>

	{#if open}
		<div class="la-kebab-menu" role="menu">
			{#each items as item}
				{#if item.formAction}
					<form
						method="POST"
						action={item.formAction}
						use:enhance
						onsubmit={(event) => {
							if (item.confirm && !window.confirm(item.confirm)) {
								event.preventDefault();
								return;
							}
							open = false;
						}}
					>
						<button
							type="submit"
							class="la-kebab-item"
							class:la-kebab-item-danger={item.danger}
							disabled={item.disabled}
							role="menuitem"
						>
							{item.label}
						</button>
					</form>
				{:else if item.href && !item.disabled}
					<a
						href={item.href}
						class="la-kebab-item"
						class:la-kebab-item-danger={item.danger}
						data-sveltekit-reload={item.href.endsWith('/download') ? '' : undefined}
						download={item.href.endsWith('/download') ? '' : undefined}
						role="menuitem"
						onclick={() => (open = false)}
					>
						{item.label}
					</a>
				{:else}
					<button
						type="button"
						class="la-kebab-item"
						class:la-kebab-item-danger={item.danger}
						disabled={item.disabled}
						title={item.disabled ? 'Folgt in einem späteren Issue' : undefined}
						role="menuitem"
						onclick={() => {
							if (!item.disabled) {
								item.onclick?.();
								open = false;
							}
						}}
					>
						{item.label}
					</button>
				{/if}
			{/each}
		</div>
	{/if}
</div>
