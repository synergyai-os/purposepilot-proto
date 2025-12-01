<script lang="ts">
	import { onMount } from "svelte";
	import { scale, fly } from "svelte/transition";
	import { Button } from "$lib/components/ui/button";
	import { Badge } from "$lib/components/ui/badge";
	import { CheckCircle2, Sparkles } from "lucide-svelte";
	import type { Program } from "$lib/config";
	import { getNextProgram } from "$lib/config";

	type Props = {
		program: Program;
		onContinue?: (nextProgram: Program | null) => void;
		onChooseAnother?: () => void;
	};

	let { program, onContinue, onChooseAnother }: Props = $props();

	let nextProgram = $derived(getNextProgram(program));
	let isDone = $derived(nextProgram === null);
	let showContent = $state(false);
	let confettiParticles = $state<Array<{ x: number; delay: number; duration: number }>>([]);

	// Generate confetti particles only on client side
	onMount(() => {
		confettiParticles = Array.from({ length: 50 }, () => ({
			x: Math.random() * 100,
			delay: Math.random() * 2,
			duration: 2 + Math.random() * 3
		}));

		// Trigger content animation after a brief delay
		setTimeout(() => {
			showContent = true;
		}, 300);
	});
</script>

<!-- Full-screen confetti overlay -->
{#if confettiParticles.length > 0}
	<div class="fixed inset-0 z-[60] overflow-hidden pointer-events-none">
		{#each confettiParticles as particle, i}
			<div
				class="confetti"
				style="--delay: {particle.delay}s; --x: {particle.x}%; --duration: {particle.duration}s;"
			/>
		{/each}
	</div>
{/if}

<!-- Celebration content -->
<div class="fixed inset-0 z-[55] flex items-center justify-center bg-background/80 backdrop-blur-sm">
	<div class="flex flex-col items-center gap-6 px-4 text-center max-w-2xl">
		{#if showContent}
			<!-- Animated checkmark -->
			<div
				class="mb-2"
				in:scale={{ duration: 600, delay: 200 }}
			>
				<div class="relative">
					<CheckCircle2
						class="h-24 w-24 text-primary animate-[scale-in_0.6s_ease-out]"
						style="animation-delay: 0.2s;"
					/>
					<Sparkles
						class="absolute -top-2 -right-2 h-8 w-8 text-yellow-400 animate-pulse"
						style="animation-delay: 0.4s;"
					/>
				</div>
			</div>

			<!-- Congratulations message -->
			<div
				in:fly={{ y: 20, duration: 600, delay: 400 }}
			>
				<h1 class="text-4xl sm:text-5xl font-bold text-foreground mb-2">
					Congratulations!
				</h1>
				<p class="text-xl sm:text-2xl text-muted-foreground">
					You've completed <span class="font-semibold text-foreground">{program.name}</span>
				</p>
			</div>

			<!-- Progress badge -->
			<div
				in:fly={{ y: 20, duration: 600, delay: 600 }}
			>
				<Badge variant="outline" class="h-8 px-4 text-sm border-primary/50">
					100% Complete
				</Badge>
			</div>

			<!-- CTA Buttons -->
			<div
				class="flex flex-col sm:flex-row gap-3 mt-4"
				in:fly={{ y: 20, duration: 600, delay: 800 }}
			>
				{#if !isDone}
					<Button
						size="sm"
						onclick={() => onContinue?.(nextProgram)}
						class="min-w-[200px]"
					>
						Continue to {nextProgram?.name}
					</Button>
				{:else}
					<Button
						size="sm"
						variant="secondary"
						class="min-w-[200px]"
						disabled
					>
						You're All Done! 🎉
					</Button>
				{/if}
				<Button
					size="sm"
					variant="outline"
					onclick={() => onChooseAnother?.()}
					class="min-w-[200px]"
				>
					Choose Another Program
				</Button>
			</div>
		{/if}
	</div>
</div>

<style>
	.confetti {
		position: absolute;
		width: 12px;
		height: 12px;
		background: var(--confetti-color);
		top: -12px;
		left: var(--x);
		opacity: 0.9;
		animation: fall var(--duration) linear var(--delay) infinite;
		transform: rotate(0deg);
		border-radius: 2px;
		box-shadow: 0 0 4px rgba(0, 0, 0, 0.2);
	}

	.confetti:nth-child(3n) {
		--confetti-color: #fbbf24; /* yellow */
	}
	.confetti:nth-child(3n + 1) {
		--confetti-color: #3b82f6; /* blue */
	}
	.confetti:nth-child(3n + 2) {
		--confetti-color: #10b981; /* green */
	}
	.confetti:nth-child(5n) {
		--confetti-color: #f472b6; /* pink */
	}
	.confetti:nth-child(7n) {
		--confetti-color: #8b5cf6; /* purple */
	}

	@keyframes fall {
		0% {
			transform: translateY(0) rotate(0deg);
			opacity: 1;
		}
		100% {
			transform: translateY(100vh) rotate(720deg);
			opacity: 0;
		}
	}

	@keyframes scale-in {
		0% {
			transform: scale(0);
			opacity: 0;
		}
		50% {
			transform: scale(1.1);
		}
		100% {
			transform: scale(1);
			opacity: 1;
		}
	}
</style>

