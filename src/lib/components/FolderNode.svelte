<script>
	import FolderNode from './FolderNode.svelte';

	let { node, path = '' } = $props();
	let fullPath = $derived(`${path}/${node.name}`);
</script>

<div class="py-1">
	<a
		href="/documents?folderPath={encodeURIComponent(fullPath)}"
		class="text-decoration-none text-reset d-inline-flex align-items-center gap-2"
	>
		<span>📁</span>
		<span>{node.name}</span>
		<span class="la-muted small">({node.count})</span>
	</a>

	{#if node.children && node.children.length > 0}
		<div class="ms-4 mt-1">
			{#each node.children as child}
				<FolderNode node={child} path={fullPath} />
			{/each}
		</div>
	{/if}
</div>
