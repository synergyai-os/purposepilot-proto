<script lang="ts">
	import { Spinner } from "$lib/components/ui/spinner";
	import { CheckCircle2 } from "lucide-svelte";
	import { quintOut } from "svelte/easing";

	type StatusStep = {
		id: string;
		label: string;
		status: "pending" | "active" | "completed";
	};

	type Props = {
		steps: StatusStep[];
	};

	let { steps }: Props = $props();

	// Find the active step (or first pending if none active)
	let activeStep = $derived(
		steps.find((s) => s.status === "active") || steps.find((s) => s.status === "pending")
	);

	// Custom flip transition - rotates upward when exiting
	function flipOut(node: HTMLElement, params: { duration?: number }) {
		return {
			duration: params.duration || 400,
			easing: quintOut,
			css: (t: number) => {
				const eased = quintOut(t);
				return `
					transform: rotateX(${90 * (1 - eased)}deg);
					opacity: ${eased};
				`;
			}
		};
	}

	// Custom flip transition - rotates from below when entering
	function flipIn(node: HTMLElement, params: { duration?: number }) {
		return {
			duration: params.duration || 400,
			easing: quintOut,
			css: (t: number) => {
				const eased = quintOut(t);
				return `
					transform: rotateX(${-90 * (1 - eased)}deg);
					opacity: ${eased};
				`;
			}
		};
	}
</script>

<div class="flex justify-center my-4" style="perspective: 1000px;">
	<div class="flex items-center gap-3 max-w-2xl w-full min-h-[20px]">
		{#key activeStep?.id}
			{#if activeStep}
				<div
					class="flex items-center gap-3 w-full"
					in:flipIn={{ duration: 400 }}
					out:flipOut={{ duration: 400 }}
				>
					<!-- Icon -->
					<div class="flex items-center justify-center shrink-0">
						{#if activeStep.status === "completed"}
							<CheckCircle2 class="h-4 w-4 text-muted-foreground" />
						{:else if activeStep.status === "active"}
							<Spinner class="h-4 w-4 text-muted-foreground" />
						{:else}
							<div class="w-1.5 h-1.5 rounded-full bg-muted-foreground/30" />
						{/if}
					</div>

					<!-- Text with gradient pulse effect -->
					<span
						class="text-sm {activeStep.status === 'active'
							? 'gradient-pulse'
							: 'text-muted-foreground'}"
					>
						{activeStep.label}
					</span>
				</div>
			{/if}
		{/key}
	</div>
</div>

<style>
	.gradient-pulse {
		/* Base color: medium grey - ensures text is visible */
		color: var(--muted-foreground);
		/* Gradient that pulses from muted to foreground (lighter) */
		background: linear-gradient(
			90deg,
			var(--muted-foreground) 0%,
			var(--foreground) 30%,
			var(--muted-foreground) 50%,
			var(--foreground) 70%,
			var(--muted-foreground) 100%
		);
		background-size: 200% 100%;
		background-clip: text;
		-webkit-background-clip: text;
		-webkit-text-fill-color: transparent;
		animation: gradient-shift 2s ease-in-out infinite;
		/* Fallback: if background-clip isn't supported, show base color */
		@supports not (-webkit-background-clip: text) {
			color: var(--muted-foreground);
			background: none;
			-webkit-text-fill-color: var(--muted-foreground);
		}
	}

	@keyframes gradient-shift {
		0%,
		100% {
			background-position: 0% 50%;
		}
		50% {
			background-position: 100% 50%;
		}
	}
</style>

