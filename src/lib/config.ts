export const fakeAuth = {
  user: {
    name: "Randy Hereman",
    email: "randy@purposepilot.com",
    avatar: "https://github.com/shadcn.png", // Using shadcn avatar as placeholder
  },
  organization: {
    name: "PurposePilot",
    id: "org_123456789",
  },
};

// Mock program data for prototype
export type ProgramStatus = "idle" | "saving" | "loading" | "complete";

export type Program = {
  id: string;
  name: string;
  totalQuestions: number;
  currentQuestionIndex: number;
  status: ProgramStatus;
};

// Configuration: Number of questions to simulate
export const SIMULATED_QUESTIONS_TOTAL = 2;

export const mockPrograms: Program[] = [
  {
    id: "alpha",
    name: "Program Alpha",
    totalQuestions: SIMULATED_QUESTIONS_TOTAL,
    currentQuestionIndex: 0,
    status: "idle",
  },
  {
    id: "beta",
    name: "Program Beta",
    totalQuestions: 50,
    currentQuestionIndex: 12,
    status: "idle",
  },
  {
    id: "gamma",
    name: "Program Gamma",
    totalQuestions: 150,
    currentQuestionIndex: 0,
    status: "idle",
  },
];

// Simulate program progress logic
export function getProgressPercentage(program: Program): number {
  if (program.totalQuestions === 0) return 0;
  return Math.round((program.currentQuestionIndex / program.totalQuestions) * 100);
}

export function getEstimatedTimeRemaining(program: Program): string {
  const remaining = program.totalQuestions - program.currentQuestionIndex;
  // Assume ~1 minute per question on average
  const minutes = remaining;
  
  if (minutes < 60) {
    return `~${minutes} min`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMins = minutes % 60;
  return remainingMins > 0 ? `~${hours}h ${remainingMins}m` : `~${hours}h`;
}

export function getCurrentProgram(): Program | null {
  // Simulate: return first program as active for now
  return mockPrograms[0] || null;
}

export function getNextProgram(currentProgram: Program | null): Program | null {
  if (!currentProgram) return null;
  
  const currentIndex = mockPrograms.findIndex(p => p.id === currentProgram.id);
  if (currentIndex === -1) return null;
  
  // Return next program in sequence, or null if it's the last one
  return mockPrograms[currentIndex + 1] || null;
}

// Status transition timing configuration
export const statusTransitionTiming = {
  // Total duration for the entire status indicator display (minimum 15 seconds)
  totalDuration: 15000, // 15 seconds
  
  // Duration for "Saving your answer" step (active state)
  savingDuration: 4000, // 4 seconds
  
  // Duration for "Thinking" step (active state) - AI considering input
  thinkingDuration: 4000, // 4 seconds
  
  // Duration for "Loading next question" step (active state)
  loadingDuration: 4000, // 4 seconds
  
  // Delay before showing the status indicator after user sends message
  initialDelay: 300, // 0.3 seconds
  
  // Delay before removing status indicator and showing AI response
  completionDelay: 100, // 0.1 seconds - minimal delay to ensure DOM updates before streaming starts
};

// Chat streaming configuration
export const chatStreamingConfig = {
  // Delay between each character during streaming (in milliseconds)
  // Lower values = faster streaming
  characterDelay: 10, // 3ms (10x faster than original 30ms)
};
