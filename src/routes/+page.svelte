<script lang="ts">
  import { Button } from "$lib/components/ui/button";
  import { fakeAuth } from "$lib/config";
</script>

<div class="flex min-h-screen flex-col items-center justify-center bg-background text-foreground">
  <div class="container flex max-w-[64rem] flex-col items-center gap-4 text-center">
    <h1 class="text-4xl font-bold sm:text-5xl md:text-6xl lg:text-7xl">
      Welcome to {fakeAuth.organization.name}
    </h1>
    <p class="max-w-[42rem] leading-normal text-muted-foreground sm:text-xl sm:leading-8">
      Experience our advanced AI chat interface prototype. 
      Designed for seamless communication and enhanced productivity.
    </p>
    <div class="flex gap-4">
      <Button href="/chat" size="lg">Start Chatting</Button>
    </div>
  </div>
</div>
