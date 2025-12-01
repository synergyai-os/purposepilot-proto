<script lang="ts">
	import * as InputGroup from "$lib/components/ui/input-group";
	import * as DropdownMenu from "$lib/components/ui/dropdown-menu";
	import { Badge } from "$lib/components/ui/badge";
	import { Globe, ArrowUp, ChevronDown } from "lucide-svelte";

	type Props = {
		value?: string;
		onSend?: () => void;
		disabled?: boolean;
		placeholder?: string;
		progressPercentage?: number;
	};

	let {
		value = $bindable(""),
		onSend,
		disabled = false,
		placeholder = "Ask, search, or make anything...",
		progressPercentage = 0
	}: Props = $props();

	type Language = "Dutch" | "Hindi" | "English";
	let selectedLanguage: Language = $state("Dutch");

	const languages: Language[] = ["Dutch", "Hindi", "English"];

	let textareaRef: HTMLTextAreaElement | null = $state(null);

	const MAX_LINES = 6;
	const MIN_HEIGHT = 60; // min-h-[60px]

	function adjustHeight() {
		if (!textareaRef) return;
		
		// Reset height to auto to get the correct scrollHeight
		textareaRef.style.height = "auto";
		
		// Get computed styles to calculate line height
		const computedStyle = window.getComputedStyle(textareaRef);
		const lineHeight = parseFloat(computedStyle.lineHeight) || 24; // fallback to 24px
		const paddingTop = parseFloat(computedStyle.paddingTop) || 12;
		const paddingBottom = parseFloat(computedStyle.paddingBottom) || 12;
		
		// Calculate max height: (line height * max lines) + padding
		const maxHeight = (lineHeight * MAX_LINES) + paddingTop + paddingBottom;
		
		// Calculate the height based on content
		const scrollHeight = textareaRef.scrollHeight;
		
		// Set height, respecting min and max
		const newHeight = Math.max(MIN_HEIGHT, Math.min(scrollHeight, maxHeight));
		textareaRef.style.height = `${newHeight}px`;
	}

	function handleKeydown(e: KeyboardEvent) {
		// CMD+Enter (Mac) or CTRL+Enter (Windows/Linux) submits
		if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
			e.preventDefault();
			if (value.trim() && !disabled && onSend) {
				onSend();
			}
		}
		// Regular Enter creates new line (default behavior - no prevention)
	}

	function handleInput() {
		adjustHeight();
	}

	// Adjust height when value changes
	$effect(() => {
		if (value !== undefined) {
			// Use setTimeout to ensure DOM is updated
			setTimeout(() => adjustHeight(), 0);
		}
	});
</script>

<InputGroup.Root 
	class="rounded-xl border shadow-sm border-border/50 bg-background"
>
			<!-- Top section: Progress percentage (always shown) -->
			<InputGroup.Addon align="block-start" class="px-3 py-2">
				<Badge variant="outline" class="h-7 px-3 text-xs border-border">
					{progressPercentage}% complete
				</Badge>
			</InputGroup.Addon>

			<!-- Main textarea -->
			<InputGroup.Textarea
				bind:ref={textareaRef}
				bind:value
				onkeydown={handleKeydown}
				oninput={handleInput}
				{placeholder}
				class="min-h-[60px] max-h-[168px] resize-none overflow-y-auto px-4 py-3 text-base placeholder:text-muted-foreground"
				style="height: 60px;"
				{disabled}
			/>

			<!-- Bottom section: controls -->
			<InputGroup.Addon align="block-end" class="px-3 py-2">
				<DropdownMenu.Root>
					<DropdownMenu.Trigger>
						{#snippet child({ props })}
							<InputGroup.Button
								{...props}
								variant="ghost"
								size="sm"
								class="h-6 gap-1.5 px-2 text-xs text-muted-foreground hover:text-foreground"
							>
								<Globe class="h-4 w-4" />
								<span>{selectedLanguage}</span>
								<ChevronDown class="h-3 w-3" />
							</InputGroup.Button>
						{/snippet}
					</DropdownMenu.Trigger>
					<DropdownMenu.Content align="start">
						{#each languages as language}
							<DropdownMenu.Item
								onclick={() => {
									selectedLanguage = language;
								}}
							>
								{language}
							</DropdownMenu.Item>
						{/each}
					</DropdownMenu.Content>
				</DropdownMenu.Root>
				<InputGroup.Button
					variant={value.trim() ? 'default' : 'ghost'}
					size="icon-xs"
					class={`ml-auto h-8 w-8 rounded-full transition-all ${
						value.trim() ? '' : 'text-muted-foreground'
					}`}
					onclick={() => {
						if (value.trim() && !disabled && onSend) {
							onSend();
						}
					}}
					disabled={!value.trim() || disabled}
				>
					<ArrowUp class="h-4 w-4" />
					<span class="sr-only">Send</span>
				</InputGroup.Button>
			</InputGroup.Addon>
</InputGroup.Root>
<div class="mt-2 text-center text-xs text-muted-foreground">
	AI can make mistakes. Please review generated responses.
</div>

