<script>
	let open = $state(false);
	let messages = $state([{ role: 'assistant', text: '' }].slice(0, 0));
	let input = $state('');
	let loading = $state(false);
	let error = $state('');
	let messageListEl = $state();

	const conversationId =
		typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
			? crypto.randomUUID()
			: String(Date.now());

	let canSend = $derived(!loading && input.trim().length > 0);

	$effect(() => {
		messages.length;
		loading;
		if (open && messageListEl) {
			messageListEl.scrollTop = messageListEl.scrollHeight;
		}
	});

	async function sendMessage() {
		const text = input.trim();
		if (!text || loading) {
			return;
		}

		messages = [...messages, { role: 'user', text }];
		input = '';
		error = '';
		loading = true;

		try {
			const response = await fetch('/api/chat', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({
					message: text,
					conversationId
				})
			});

			const data = await response.json().catch(() => null);

			if (!response.ok) {
				error = data?.reply || 'Unable to get a response. Please try again.';
				return;
			}

			messages = [...messages, { role: 'assistant', text: data?.reply ?? '' }];
		} catch {
			error = 'Network error. Please check your connection and try again.';
		} finally {
			loading = false;
		}
	}
</script>

<div class="chat-widget position-fixed bottom-0 end-0 p-3">
	{#if open}
		<div class="card shadow chat-panel mb-2" role="dialog" aria-label="Document Chat">
			<div class="card-header d-flex justify-content-between align-items-center">
				<span class="fw-semibold">Document Chat</span>
				<button
					type="button"
					class="btn btn-sm btn-outline-secondary"
					aria-label="Close chat"
					onclick={() => (open = false)}
				>
					✕
				</button>
			</div>

			<div class="card-body chat-messages" bind:this={messageListEl}>
				{#if messages.length === 0}
					<p class="text-muted small mb-0">
						Ask a question about your uploaded documents.
					</p>
				{/if}

				{#each messages as msg, index (index)}
					<div class="chat-row {msg.role === 'user' ? 'chat-row-user' : 'chat-row-assistant'}">
						<div class="chat-bubble {msg.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-assistant'}">
							{msg.text}
						</div>
					</div>
				{/each}

				{#if loading}
					<div class="chat-row chat-row-assistant">
						<div class="chat-bubble chat-bubble-assistant text-muted d-flex align-items-center gap-2">
							<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
							<span>Thinking...</span>
						</div>
					</div>
				{/if}

				{#if error}
					<div class="alert alert-danger py-2 px-3 mb-0 mt-2 small" role="alert">
						{error}
					</div>
				{/if}
			</div>

			<form
				class="card-footer chat-form"
				onsubmit={(event) => {
					event.preventDefault();
					sendMessage();
				}}
			>
				<div class="input-group">
					<input
						type="text"
						class="form-control"
						placeholder="Ask about your documents..."
						bind:value={input}
						disabled={loading}
						aria-label="Chat message"
					/>
					<button type="submit" class="btn btn-primary" disabled={!canSend}>
						{loading ? '...' : 'Send'}
					</button>
				</div>
			</form>
		</div>
	{/if}

	<button
		type="button"
		class="btn btn-primary rounded-pill shadow chat-toggle"
		onclick={() => (open = !open)}
		aria-expanded={open}
	>
		{open ? 'Close Chat' : 'Chat'}
	</button>
</div>

<style>
	.chat-widget {
		position: fixed;
		bottom: 1rem;
		right: 1rem;
		z-index: 1050;
		display: flex;
		flex-direction: column;
		align-items: flex-end;
	}

	.chat-panel {
		width: 340px;
		max-width: calc(100vw - 2rem);
		background: #fff;
		border: 1px solid #dee2e6;
		border-radius: 0.5rem;
		box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.15);
		overflow: hidden;
		margin-bottom: 0.5rem;
		display: flex;
		flex-direction: column;
	}

	.card-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 0.75rem 1rem;
		background: #f8f9fa;
		border-bottom: 1px solid #dee2e6;
	}

	.chat-messages {
		height: 320px;
		overflow-y: auto;
		padding: 0.75rem;
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	.chat-row {
		display: flex;
	}

	.chat-row-user {
		justify-content: flex-end;
	}

	.chat-row-assistant {
		justify-content: flex-start;
	}

	.chat-bubble {
		max-width: 82%;
		padding: 0.5rem 0.75rem;
		border-radius: 0.75rem;
		font-size: 0.9rem;
		line-height: 1.4;
		white-space: pre-wrap;
		word-break: break-word;
	}

	.chat-bubble-user {
		background: #0d6efd;
		color: #fff;
	}

	.chat-bubble-assistant {
		background: #f1f3f5;
		color: #212529;
	}

	.chat-form {
		padding: 0.5rem;
		background: #f8f9fa;
		border-top: 1px solid #dee2e6;
	}

	.input-group {
		display: flex;
		gap: 0.5rem;
	}

	.form-control {
		flex: 1;
		padding: 0.375rem 0.75rem;
		border: 1px solid #ced4da;
		border-radius: 0.375rem;
	}

	.alert-danger {
		background: #f8d7da;
		color: #842029;
		border: 1px solid #f5c2c7;
		border-radius: 0.375rem;
		padding: 0.5rem 0.75rem;
	}

	.chat-toggle {
		padding: 0.5rem 1rem;
		border-radius: 999px;
		background: #0d6efd;
		color: #fff;
		border: none;
		cursor: pointer;
	}
</style>
