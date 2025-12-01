<script lang="ts">
  import { onMount, tick } from "svelte";
  import { Button } from "$lib/components/ui/button";
  import { Input } from "$lib/components/ui/input";
  import * as Avatar from "$lib/components/ui/avatar";
  import * as Sheet from "$lib/components/ui/sheet";
  import * as DropdownMenu from "$lib/components/ui/dropdown-menu";
  import { Separator } from "$lib/components/ui/separator";
  import { Spinner } from "$lib/components/ui/spinner";
  import ChatInput from "$lib/components/chat-input.svelte";
  import ProgramProgress from "$lib/components/program-progress.svelte";
  import StatusIndicator from "$lib/components/status-indicator.svelte";
  import ProgramCelebration from "$lib/components/program-celebration.svelte";
  import { fakeAuth, getCurrentProgram, getProgressPercentage, getNextProgram, type ProgramStatus, statusTransitionTiming, chatStreamingConfig, type Program } from "$lib/config";
  import {
    Plus,
    PanelLeft,
    SquarePen,
    ChevronDown,
    Sun,
    Moon,
    Globe,
    ChevronUp
  } from "lucide-svelte";
  import { toggleMode, mode } from "mode-watcher";

  // State variables
  type Message = 
    | { role: "user" | "ai"; content: string; type?: "text" }
    | { role: "ai"; type: "status"; steps: Array<{ id: string; label: string; status: "pending" | "active" | "completed" }> };
  
  let messages = $state<Message[]>([]);
  let inputValue = $state("");
  let isSidebarOpen = $state(false);
  let isStreaming = $state(false);
  let chatContainer: HTMLElement;
  let inputContainer: HTMLElement;

  // Scroll management state
  let isUserScrolling = false;
  let wasAtBottom = true;
  let lastAIMessageStart = 0;
  let showNavigationArrow = $state(false);
  let scrollTimeout: ReturnType<typeof setTimeout>;

  let isLoading = $state(true);

  // Program state
  let currentProgram = $state(getCurrentProgram());
  let programStatus = $state<ProgramStatus | null>(null);
  let statusMessageTimeout: ReturnType<typeof setTimeout> | null = null;
  
  // Update programStatus when currentProgram changes
  $effect(() => {
    programStatus = currentProgram?.status || null;
  });
  
  // Check if program is complete
  let isProgramComplete = $derived(
    currentProgram ? getProgressPercentage(currentProgram) >= 100 : false
  );


  // Simulate data loading and send proactive greeting
  onMount(() => {
    const timer = setTimeout(async () => {
      isLoading = false;
      await tick(); // Ensure DOM updates
      // Stream in personalized AI greeting after loading
      await streamMessage(`Hi ${fakeAuth.user.name}! I'm here to help you with your projects.`);
    }, 2000);
    return () => clearTimeout(timer);
  });

  // Simulate program status transitions
  function simulateStatusTransition(newStatus: ProgramStatus, duration: number = 2000) {
    if (statusMessageTimeout) clearTimeout(statusMessageTimeout);
    
    programStatus = newStatus;
    
    if (newStatus === "saving" || newStatus === "loading") {
      statusMessageTimeout = setTimeout(() => {
        programStatus = "complete";
        setTimeout(() => {
          programStatus = "idle";
        }, 1500);
      }, duration);
    }
  }

  const aiResponses = [
    // Short responses (1-2 sentences)
    "That's an interesting perspective. Tell me more about how you envision this working within your team's workflow.",
    "Could you clarify what you mean by 'optimization'? Are we talking about performance or user journey?",
    "Great question! Let me break this down for you.",
    "I see what you're getting at. Let's explore this further.",
    "That's a common challenge. Here's what I recommend.",

    // Medium responses (3-5 sentences)
    "I can certainly help with that. Based on your organization's data, we've seen a 20% increase in productivity when implementing similar strategies. The key is starting small and measuring impact before scaling.",
    "Here is a summary of the key points: 1. Focus on user experience. 2. Iterate quickly. 3. Gather feedback continuously. These principles have proven successful across multiple industries and team sizes.",
    "I'm simulating a complex analysis right now... Done. The results suggest a strong correlation between engagement and feature adoption. This aligns with industry benchmarks showing that engaged users are 2.3x more likely to become advocates.",

    // Long responses (6+ sentences, comprehensive)
    "This is a fascinating challenge that touches on several key areas of modern software development and team dynamics. Let me walk you through a comprehensive approach that combines technical excellence with organizational psychology. First, we need to establish clear success metrics that align with your business objectives. Then, we'll implement a phased rollout strategy that minimizes disruption while maximizing learning opportunities. Each phase should include specific milestones, stakeholder check-ins, and data collection points to ensure we're moving in the right direction. We'll also want to consider change management principles, ensuring that team members feel supported throughout the transition. Finally, we'll establish feedback loops and adjustment mechanisms so we can pivot quickly based on real-world results rather than assumptions. This approach has helped similar organizations reduce implementation time by 40% while increasing adoption rates by 65%.",

    "Let me provide you with a detailed analysis of this situation. From what you've described, there are several interconnected factors at play that could be influencing the outcomes you're seeing. The user experience challenges you're facing are likely compounded by underlying technical debt and organizational communication gaps. Based on industry research from Gartner and Forrester, organizations in similar situations typically see improvement through a three-pronged approach: 1) Immediate tactical fixes to address the most pressing pain points, 2) Medium-term strategic initiatives to rebuild foundational systems, and 3) Long-term cultural changes to foster innovation and collaboration. Each of these requires different leadership approaches and resource allocation. The tactical fixes might involve quick wins like UI improvements or process optimizations that can be implemented within weeks. The strategic initiatives could take 3-6 months and involve technology upgrades or team restructuring. The cultural changes are ongoing and require consistent leadership attention. Success metrics should be established for each level, with clear accountability and regular progress reviews. This comprehensive approach ensures that you're addressing symptoms while also treating root causes.",

    "Excellent observation! This touches on one of the most critical aspects of modern product development - the intersection of user needs, technical feasibility, and business viability. Let me break this down systematically for you. First, the user perspective: Research from Nielsen Norman Group shows that users form opinions about your product within the first 50 milliseconds of interaction. This means every pixel, every interaction, and every loading state contributes to their overall perception. Second, the technical perspective: We need to balance innovation with stability. Cutting-edge features are exciting, but they must be built on solid foundations. Third, the business perspective: Every feature decision should tie back to measurable business outcomes. Whether that's increased conversion rates, reduced support tickets, or improved customer lifetime value. The challenge lies in optimizing all three simultaneously. One approach that's proven successful is the 'Jobs To Be Done' framework, which focuses on understanding the progress users are trying to make in their lives, rather than just their stated needs. This helps identify features that truly move the needle. Another powerful tool is cohort analysis, which can reveal how different user segments respond to changes. Finally, A/B testing with statistical significance ensures that decisions are data-driven rather than opinion-based. When these elements align - great user experience, solid technical implementation, and clear business impact - you create products that don't just satisfy users, but delight them.",

    "I appreciate you bringing this up - it's exactly the kind of strategic thinking that separates good teams from great ones. Let me share some insights from working with similar organizations. The scenario you're describing involves multiple stakeholders with potentially competing priorities, which is actually quite common in scaling companies. The key is to create alignment through shared vision and clear decision-making frameworks. Start by mapping out all the stakeholders and their primary concerns. Then, identify the decision-making criteria that everyone can agree on - things like user impact, technical feasibility, and business value. Once you have that framework, you can evaluate options objectively. Another important aspect is communication cadence. Regular updates, even when there's no major news, help maintain trust and reduce anxiety. Consider implementing a 'single source of truth' for project status - this could be a shared dashboard, regular all-hands updates, or a dedicated Slack channel. Risk management is also crucial. What are the potential failure modes, and how can you mitigate them? Finally, celebrate small wins along the way. This builds momentum and maintains morale during challenging projects. Organizations that excel at this tend to have 30-40% higher project success rates and significantly better team satisfaction scores.",

    "This is a perfect example of how modern development practices can create both opportunities and challenges. Let me provide you with a comprehensive overview of how to approach this effectively. The foundation of any successful implementation is understanding your current state - what systems you have, how they interact, and where the bottlenecks occur. From there, you can develop a roadmap that prioritizes high-impact, low-risk changes while building toward your long-term vision. One powerful approach is the 'dual-track' methodology: maintaining your current systems while building new capabilities in parallel. This allows you to innovate without disrupting existing operations. Technical debt management becomes crucial here - you need to balance the cost of maintaining legacy systems with the benefits of new features. User feedback loops are essential; consider implementing feature flags, canary releases, and A/B testing to gather data quickly. Team structure matters too - cross-functional teams that include product, engineering, design, and operations tend to produce better outcomes. Finally, don't underestimate the importance of organizational change management. People need time to adapt to new ways of working, and providing training and support during transitions can make or break your success.",

    "Your question reveals a deep understanding of the complexities involved in modern software development. Let me provide a thorough analysis that addresses both the immediate tactical concerns and the broader strategic implications. From a technical standpoint, you're dealing with a classic tradeoff between speed and quality, innovation and stability. The solution often lies in finding the right balance for your specific context. Consider implementing a 'risk-adjusted' approach where you evaluate each decision through three lenses: 1) User impact - how does this affect the people using your product? 2) Business impact - what's the potential revenue or cost implications? 3) Technical impact - how does this affect your ability to maintain and evolve the system? For the tactical implementation, focus on incremental improvements that can be shipped quickly while building toward larger architectural changes. This might involve techniques like strangler pattern migrations or parallel system development. On the organizational side, consider how your team structure and processes support or hinder these goals. Are you using agile methodologies effectively? Do you have the right mix of generalists and specialists? Are your feedback loops tight enough to catch issues early? Finally, measurement and learning are crucial. What metrics are you tracking? How are you using data to inform decisions? Organizations that excel in this area typically see 25-35% improvements in delivery speed while maintaining or improving quality metrics.",

    "This touches on one of the most important aspects of product development - the relationship between user needs and technical implementation. Let me provide you with a detailed framework for thinking about this. First, start with the user problem: What job are they trying to get done? What are their pain points and motivations? Then, map this to technical possibilities while considering constraints like time, budget, and existing systems. The key is to find the intersection between what's desirable, viable, and feasible. One effective approach is to create a 'solution space' that includes multiple options at different levels of complexity and risk. For each option, evaluate: 1) User value - how much does this solve the problem? 2) Implementation effort - how much time and resources are required? 3) Risk level - what's the chance of success and potential downsides? 4) Learning value - what will you learn regardless of the outcome? This multi-dimensional evaluation helps you make informed decisions. Consider also the concept of 'progressive disclosure' - starting with simple solutions and adding complexity only when justified by user needs and business value. Finally, remember that the best solutions often come from understanding the underlying principles rather than just following trends. Focus on fundamental user needs and technical capabilities, and the right approach will become clearer.",

    "You're asking about a topic that sits at the intersection of technology, psychology, and business strategy. Let me provide a comprehensive response that covers the key considerations. The challenge you're facing involves balancing immediate user needs with long-term system health, which is a common tension in growing organizations. From a user experience perspective, speed and reliability are paramount - users expect instant responses and frictionless interactions. However, building systems that can scale while maintaining this level of performance requires careful architectural decisions. Consider implementing a 'layered' approach: 1) User-facing layer optimized for speed and simplicity, 2) Service layer handling business logic, 3) Data layer managing persistence and analytics. Each layer can be optimized independently while maintaining clear interfaces. Monitoring and observability become critical - you need to track not just system performance but also user behavior and satisfaction metrics. This data-driven approach allows you to make informed decisions about where to invest. Don't forget about team dynamics either; building systems that are maintainable requires developers who understand the codebase and can make confident changes. This often means investing in documentation, testing, and knowledge sharing. Finally, consider the concept of 'evolutionary architecture' - designing systems that can adapt and evolve as your understanding of user needs and technical capabilities grows. This approach has helped organizations reduce technical debt by 50% while improving user satisfaction scores by 40%.",

    "This is an excellent question that gets to the heart of what makes successful products and teams. Let me provide you with a detailed analysis that draws from both research and practical experience. The scenario you're describing involves multiple complex factors that interact in non-obvious ways. From a cognitive perspective, users process information in patterns that don't always align with how we think about system design. Research from the Nielsen Norman Group shows that users typically have 'mental models' of how systems should work, and when reality doesn't match these models, confusion and frustration result. On the technical side, modern systems are increasingly complex, with distributed architectures, microservices, and cloud infrastructure adding layers of abstraction. The key to success lies in creating alignment between these different perspectives. One powerful approach is 'user-centered design thinking' combined with 'systems thinking.' This means understanding not just individual user needs, but how different parts of your system interact and affect each other. Consider implementing 'user journey mapping' to identify all the touchpoints where users interact with your product. Then, for each touchpoint, evaluate the technical complexity, business value, and user impact. This creates a clear prioritization framework. Another important consideration is feedback loops - how quickly can you learn from user behavior and adjust your approach? Tools like A/B testing, user analytics, and session recordings can provide valuable insights. Finally, remember that successful products are built by teams that combine technical excellence with deep empathy for users. This requires both technical skills and 'soft' skills like communication, collaboration, and user advocacy."
  ];

  const history = [
    { id: 1, title: "Project Alpha Kickoff", date: "Today" },
    { id: 2, title: "Marketing Strategy Q4", date: "Yesterday" },
    { id: 3, title: "Bug Report: Login Flow", date: "Previous 7 Days" },
    { id: 4, title: "Team Retrospective", date: "Previous 7 Days" },
    { id: 5, title: "Competitor Analysis", date: "Previous 30 Days" },
    { id: 6, title: "Feature Brainstorming", date: "Previous 30 Days" },
  ];

  // Scroll detection and management
  function checkIfAtBottom() {
    if (!chatContainer) return true;
    const threshold = 50; // pixels from bottom
    return chatContainer.scrollTop + chatContainer.clientHeight >= chatContainer.scrollHeight - threshold;
  }

  function hasContentBelowViewport() {
    if (!chatContainer) return false;
    // Check if there's scrollable content below the current viewport
    return chatContainer.scrollTop + chatContainer.clientHeight < chatContainer.scrollHeight - 10;
  }

  function handleScroll() {
    // Clear existing timeout
    if (scrollTimeout) clearTimeout(scrollTimeout);

    // Mark user as actively scrolling
    isUserScrolling = true;

    // Debounce scroll detection
    scrollTimeout = setTimeout(() => {
      const nowAtBottom = checkIfAtBottom();
      
      // Update wasAtBottom for auto-scroll logic
      wasAtBottom = nowAtBottom;

      // Only show arrow when:
      // 1. User has scrolled up (not at bottom)
      // 2. Streaming is complete
      // 3. There's content below the viewport
      if (!isStreaming && !nowAtBottom && hasContentBelowViewport()) {
        showNavigationArrow = true;
      } else {
        // Hide arrow if user scrolls back to bottom or if streaming
        showNavigationArrow = false;
      }

      isUserScrolling = false;
    }, 150);
  }

  function scrollToLastMessage() {
    if (!chatContainer) return;

    // Calculate the optimal scroll position for the last AI message
    const messageElements = chatContainer.querySelectorAll('[data-message-role="ai"]');
    const lastMessage = messageElements[messageElements.length - 1] as HTMLElement;

    if (lastMessage) {
      const containerRect = chatContainer.getBoundingClientRect();
      const messageRect = lastMessage.getBoundingClientRect();
      const relativeTop = messageRect.top - containerRect.top;
      const scrollTop = chatContainer.scrollTop + relativeTop;

      // For long messages, scroll to top of message; for shorter ones, center
      const viewportHeight = chatContainer.clientHeight;
      const messageHeight = messageRect.height;
      const optimalScroll = messageHeight > viewportHeight * 0.8
        ? scrollTop - 20 // Top of message with small padding
        : scrollTop - (viewportHeight / 2) + (messageHeight / 2); // Center of message

      chatContainer.scrollTo({
        top: Math.max(0, optimalScroll),
        behavior: 'smooth'
      });
    }
  }

  function scrollToBottom() {
    if (chatContainer && !isUserScrolling) {
      chatContainer.scrollTop = chatContainer.scrollHeight;
    }
  }

  async function streamMessage(content: string) {
    isStreaming = true;
    showNavigationArrow = false; // Hide arrow during streaming

    // Capture scroll position at start of AI message
    lastAIMessageStart = chatContainer?.scrollTop ?? 0;

    messages = [...messages, { role: "ai", content: "", type: "text" }];
    await tick(); // Wait for DOM update

    let i = 0;
    const interval = setInterval(async () => {
      if (i < content.length) {
        const lastMessage = messages[messages.length - 1];
        if (lastMessage && 'content' in lastMessage) {
          lastMessage.content += content[i];
        }
        i++;
        await tick();

        // Only auto-scroll if user wasn't actively scrolling and was at bottom
        if (!isUserScrolling && wasAtBottom) {
          scrollToBottom();
        }
      } else {
        clearInterval(interval);
        isStreaming = false;

        // After streaming completes, check if arrow should be shown
        // Only show if user has scrolled up and content is below viewport
        await tick(); // Ensure final DOM update
        setTimeout(() => {
          if (!checkIfAtBottom() && hasContentBelowViewport()) {
            showNavigationArrow = true;
          }
        }, 100); // Small delay to ensure DOM has updated
      }
    }, chatStreamingConfig.characterDelay);
  }

  function handleContinueToNext(nextProgram: Program | null) {
    if (!nextProgram) return;
    
    // Switch to next program (for prototype, reset progress but keep same structure)
    currentProgram = {
      ...nextProgram,
      currentQuestionIndex: 0,
      status: "idle" as ProgramStatus
    };
    
    // Reset chat for new program
    messages = [];
    inputValue = "";
    isStreaming = false;
    showNavigationArrow = false;
  }

  function handleChooseAnother() {
    // For prototype: show program selector dropdown or reset to first program
    // For now, just reset to first program
    currentProgram = {
      ...getCurrentProgram()!,
      currentQuestionIndex: 0,
      status: "idle" as ProgramStatus
    };
    
    // Reset chat
    messages = [];
    inputValue = "";
    isStreaming = false;
    showNavigationArrow = false;
  }

  async function sendMessage() {
    if (!inputValue.trim() || isStreaming) return;

    const userMessage = inputValue;
    messages = [...messages, { role: "user", content: userMessage }];
    inputValue = "";
    showNavigationArrow = false; // Hide arrow when sending new message
    await tick();

    // Only scroll to bottom if user was already at bottom
    if (wasAtBottom && !isUserScrolling) {
      scrollToBottom();
    }

    // Simulate saving answer if program is active
    if (currentProgram) {
      // Check if this is the final question
      const willBeComplete = currentProgram.currentQuestionIndex + 1 >= currentProgram.totalQuestions;
      
      // Create status indicator with steps - NEW ORDER: Thinking → Saving → Loading/Completing
      const steps = [
        {
          id: "thinking",
          label: "Thinking",
          status: "active" as const
        },
        {
          id: "saving",
          label: "Saving your answer",
          status: "pending" as const
        },
        {
          id: willBeComplete ? "completing" : "loading",
          label: willBeComplete ? "Completing program" : "Loading next question",
          status: "pending" as const
        }
      ];
      
      // Add status indicator to chat after initial delay
      setTimeout(async () => {
        messages = [...messages, { role: "ai", type: "status", steps }];
        await tick();
        if (wasAtBottom && !isUserScrolling) {
          scrollToBottom();
        }
        
        // Update status after thinking duration - mark thinking as completed, saving as active
        setTimeout(async () => {
          const updatedSteps = [
            {
              id: "thinking",
              label: "Thinking",
              status: "completed" as const
            },
            {
              id: "saving",
              label: "Saving your answer",
              status: "active" as const
            },
            {
              id: "loading",
              label: "Loading next question",
              status: "pending" as const
            }
          ];
          
          // Update the last message (status indicator)
          const lastIndex = messages.length - 1;
          if (messages[lastIndex]?.type === "status") {
            messages[lastIndex] = { role: "ai", type: "status", steps: updatedSteps };
          }
          simulateStatusTransition("saving", statusTransitionTiming.savingDuration);
          await tick();
          if (wasAtBottom && !isUserScrolling) {
            scrollToBottom();
          }
          
          // Update status after saving duration - mark saving as completed
          // AND UPDATE PROGRESS HERE (+1)
          setTimeout(async () => {
            // Update progress tracker after saving completes
            if (currentProgram) {
              currentProgram.currentQuestionIndex = Math.min(
                currentProgram.currentQuestionIndex + 1,
                currentProgram.totalQuestions
              );
            }
            
            // Check if this was the final question
            const isFinalQuestion = currentProgram && 
              currentProgram.currentQuestionIndex >= currentProgram.totalQuestions;
            
            if (isFinalQuestion) {
              // Show "Completing program" step instead of loading next question
              const completingSteps = [
                {
                  id: "thinking",
                  label: "Thinking",
                  status: "completed" as const
                },
                {
                  id: "saving",
                  label: "Saving your answer",
                  status: "completed" as const
                },
                {
                  id: "completing",
                  label: "Completing program",
                  status: "active" as const
                }
              ];
              
              // Update the last message (status indicator)
              const statusIndex = messages.length - 1;
              if (messages[statusIndex]?.type === "status") {
                messages[statusIndex] = { role: "ai", type: "status", steps: completingSteps };
              }
              await tick();
              if (wasAtBottom && !isUserScrolling) {
                scrollToBottom();
              }
              
              // After completing step, show celebration
              setTimeout(async () => {
                // Remove status indicator
                messages = messages.filter((msg, idx) => idx !== statusIndex);
                await tick();
                // Celebration UI will automatically show because isProgramComplete is now true
              }, 2000); // 2 seconds for "Completing program" step
            } else {
              // Normal flow: show loading next question
              const loadingSteps = [
                {
                  id: "thinking",
                  label: "Thinking",
                  status: "completed" as const
                },
                {
                  id: "saving",
                  label: "Saving your answer",
                  status: "completed" as const
                },
                {
                  id: "loading",
                  label: "Loading next question",
                  status: "active" as const
                }
              ];
              
              // Update the last message (status indicator)
              const statusIndex = messages.length - 1;
              if (messages[statusIndex]?.type === "status") {
                messages[statusIndex] = { role: "ai", type: "status", steps: loadingSteps };
              }
              simulateStatusTransition("loading", statusTransitionTiming.loadingDuration);
              await tick();
              if (wasAtBottom && !isUserScrolling) {
                scrollToBottom();
              }
              
              // Update status to completed after loading duration
              setTimeout(async () => {
                simulateStatusTransition("loading", 0);
                
                const completedSteps = [
                  {
                    id: "thinking",
                    label: "Thinking",
                    status: "completed" as const
                  },
                  {
                    id: "saving",
                    label: "Saving your answer",
                    status: "completed" as const
                  },
                  {
                    id: "loading",
                    label: "Loading next question",
                    status: "completed" as const
                  }
                ];
                
                // Update the last message (status indicator)
                if (messages[statusIndex]?.type === "status") {
                  messages[statusIndex] = { role: "ai", type: "status", steps: completedSteps };
                }
                await tick();
                
                // Remove status indicator after completion delay and show AI response
                setTimeout(async () => {
                  messages = messages.filter((msg, idx) => idx !== statusIndex);
                  await tick();
                  
                  isStreaming = true;
                  const responseText = aiResponses[Math.floor(Math.random() * aiResponses.length)];
                  await streamMessage(responseText);
                }, statusTransitionTiming.completionDelay);
              }, statusTransitionTiming.loadingDuration);
            }
          }, statusTransitionTiming.savingDuration);
        }, statusTransitionTiming.thinkingDuration);
      }, statusTransitionTiming.initialDelay);
    } else {
      // No program active - proceed directly to AI response
      isStreaming = true;
      setTimeout(async () => {
        const responseText = aiResponses[Math.floor(Math.random() * aiResponses.length)];
        await streamMessage(responseText);
      }, 600);
    }
  }

</script>

<div class="flex h-screen flex-col text-foreground">
	<!-- Sticky Top Bar (always visible) -->
	<header
		class="sticky top-0 z-20 flex items-center justify-between border-b bg-background/95 px-4 py-3 backdrop-blur supports-[backdrop-filter]:bg-background/60"
	>
		<div class="flex items-center gap-2">
			<Sheet.Root bind:open={isSidebarOpen}>
				<Sheet.Trigger>
					{#snippet child({ props })}
						<Button
							{...props}
							variant="ghost"
							size="icon"
							class="text-muted-foreground hover:text-foreground"
						>
							<PanelLeft class="h-5 w-5" />
						</Button>
					{/snippet}
				</Sheet.Trigger>
				<Sheet.Content side="left" class="w-[300px] sm:w-[350px]">
					<Sheet.Header>
						<Sheet.Title class="text-left">History</Sheet.Title>
					</Sheet.Header>
					<div class="mt-4 flex flex-col gap-1">
						{#if history.length === 0}
							<div
								class="flex h-full flex-col items-center justify-center gap-2 p-4 text-center text-muted-foreground"
							>
								<span class="text-sm">No threads found</span>
							</div>
						{:else}
							{#each history as item}
								<Button variant="ghost" class="justify-start font-normal">
									<span class="truncate">{item.title}</span>
									<span class="ml-auto text-xs text-muted-foreground">{item.date}</span>
								</Button>
							{/each}
						{/if}
					</div>
				</Sheet.Content>
			</Sheet.Root>

			<Button
				variant="ghost"
				size="icon"
				class="text-muted-foreground hover:text-foreground"
				onclick={() => {
					messages = [];
				}}
			>
				<SquarePen class="h-5 w-5" />
			</Button>

			<DropdownMenu.Root>
				<DropdownMenu.Trigger>
					{#snippet child({ props })}
						<Button {...props} variant="ghost" class="gap-2 font-semibold text-lg">
							Program Selector
							<ChevronDown class="h-4 w-4 text-muted-foreground" />
						</Button>
					{/snippet}
				</DropdownMenu.Trigger>
				<DropdownMenu.Content align="start">
					<DropdownMenu.Item>Program Alpha</DropdownMenu.Item>
					<DropdownMenu.Item>Program Beta</DropdownMenu.Item>
					<DropdownMenu.Item>Program Gamma</DropdownMenu.Item>
				</DropdownMenu.Content>
			</DropdownMenu.Root>
		</div>

		<div class="flex items-center gap-2">
			<Button variant="ghost" class="hidden sm:flex" href="#">Readme</Button>

			<Button onclick={toggleMode} variant="ghost" size="icon">
				<Sun
					class="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0"
				/>
				<Moon
					class="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100"
				/>
				<span class="sr-only">Toggle theme</span>
			</Button>

			<Avatar.Root class="h-8 w-8">
				<Avatar.Image src={fakeAuth.user.avatar} alt={fakeAuth.user.name} />
				<Avatar.Fallback>RH</Avatar.Fallback>
			</Avatar.Root>
		</div>
	</header>

	{#if isProgramComplete && currentProgram}
		<!-- Celebration UI -->
		<ProgramCelebration
			program={currentProgram}
			onContinue={handleContinueToNext}
			onChooseAnother={handleChooseAnother}
		/>
	{:else}
		<!-- Normal Chat UI -->
		<!-- Program Progress Bar -->
		<ProgramProgress program={currentProgram} />

		<!-- Chat Area -->
	<div
		class="flex-1 overflow-y-auto p-4 sm:p-6 pb-32"
		bind:this={chatContainer}
		onscroll={handleScroll}
	>
		<div class="mx-auto flex max-w-3xl flex-col gap-6">
			{#if isLoading}
				<!-- Loading Screen -->
				<div class="mt-20 flex flex-col items-center gap-6 text-center">
					<Spinner class="h-12 w-12 text-primary" />
					<div class="space-y-2">
						<h2 class="text-xl font-semibold text-foreground">Initializing PurposePilot</h2>
						<p class="text-sm text-muted-foreground animate-pulse">Loading your personalized workspace...</p>
					</div>
				</div>
			{:else if messages.length === 0}
				<!-- Welcome Screen -->
				<div class="mt-20 flex flex-col items-center gap-4 text-center text-muted-foreground">
					<div class="rounded-full bg-muted p-4">
						<Globe class="h-8 w-8" />
					</div>
					<h2 class="text-2xl font-semibold text-foreground">How can I help you today?</h2>
					<p>Ask me anything about your project or organization.</p>
				</div>
			{/if}

			{#each messages as message, index}
				{#if message.type === "status"}
					<!-- Status Indicator Component (centered, Perplexity-style) -->
					<StatusIndicator steps={message.steps} />
				{:else}
					<!-- Regular Text Messages -->
					<div
						class={message.role === 'user' ? 'flex justify-end gap-3' : 'flex justify-start gap-3'}
						data-message-role={message.role}
						data-message-index={index}
					>
						{#if message.role === 'ai'}
							<Avatar.Root class="size-8 shrink-0">
								<Avatar.Image src="/ai-avatar.png" alt="AI Coach" />
								<Avatar.Fallback class="bg-primary text-primary-foreground text-xs font-semibold">AI</Avatar.Fallback>
							</Avatar.Root>
						{/if}

						<div
							class={`max-w-[80%] rounded-2xl px-5 py-3 ${
								message.role === 'user'
									? 'bg-primary text-primary-foreground'
									: 'bg-muted text-foreground'
							}`}
						>
							<p class="leading-relaxed">{message.content}</p>
						</div>

						{#if message.role === 'user'}
							<Avatar.Root class="size-8 shrink-0">
								<Avatar.Image src={fakeAuth.user.avatar} alt={fakeAuth.user.name} />
								<Avatar.Fallback class="bg-primary text-primary-foreground text-xs font-semibold">
									{fakeAuth.user.name.split(' ').map(n => n[0]).join('').toUpperCase()}
								</Avatar.Fallback>
							</Avatar.Root>
						{/if}
					</div>
				{/if}
			{/each}
		</div>
	</div>

		<!-- Input Area (hidden when program is complete) -->
		{#if !isProgramComplete}
			<div class="sticky bottom-0 z-10 px-4 sm:px-6 py-0" style="background-color: rgba(255, 255, 0, 0.3) !important;" bind:this={inputContainer}>
				<div class="mx-auto max-w-3xl" style="background-color: transparent !important;">
				{#if showNavigationArrow}
					<div class="absolute -top-12 left-1/2 transform -translate-x-1/2 z-20">
						<Button
							variant="secondary"
							size="sm"
							class="rounded-full shadow-lg border border-border/50 bg-background/95 backdrop-blur-sm hover:bg-background transition-all duration-200"
							onclick={scrollToLastMessage}
							title="Scroll to latest response"
						>
							<ChevronDown class="h-4 w-4" />
						</Button>
					</div>
				{/if}
				<ChatInput 
					bind:value={inputValue} 
					onSend={sendMessage} 
					disabled={isStreaming}
					progressPercentage={currentProgram ? getProgressPercentage(currentProgram) : 0}
				/>
				</div>
			</div>
		{/if}
	{/if}
</div>
