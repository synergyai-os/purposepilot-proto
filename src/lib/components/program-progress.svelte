<script lang="ts">
	import { Badge } from "$lib/components/ui/badge";
	import { Progress } from "$lib/components/ui/progress";
	import type { Program } from "$lib/config";
	import { getProgressPercentage, getEstimatedTimeRemaining } from "$lib/config";

	type Props = {
		program: Program | null;
	};

	let { program }: Props = $props();

	let progressPercentage = $derived(program ? getProgressPercentage(program) : 0);
	let timeRemaining = $derived(program ? getEstimatedTimeRemaining(program) : "");
</script>

{#if program}
	<div
		class="sticky top-[57px] z-10 flex items-center gap-4 border-b bg-background/95 px-4 py-2.5 backdrop-blur supports-[backdrop-filter]:bg-background/60"
	>
		<!-- Program Name Badge -->
		<Badge variant="secondary" class="font-semibold">
			{program.name}
		</Badge>

		<!-- Progress Bar -->
		<div class="flex-1 flex items-center gap-3">
			<Progress value={progressPercentage} class="h-2 flex-1 max-w-md" />
			<span class="text-sm text-muted-foreground whitespace-nowrap">
				{program.currentQuestionIndex} / {program.totalQuestions} ({progressPercentage}%)
			</span>
		</div>

		<!-- Time Estimate -->
		{#if timeRemaining}
			<span class="text-xs text-muted-foreground whitespace-nowrap hidden sm:inline">
				{timeRemaining} remaining
			</span>
		{/if}
	</div>
{/if}

