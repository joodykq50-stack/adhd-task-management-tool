import { AppHeader } from '@/components/planner/app-header'
import { AssistantPanel } from '@/components/planner/assistant-panel'
import { BrainDump } from '@/components/planner/brain-dump'
import { FocusCard } from '@/components/planner/focus-card'
import { PlannerProvider } from '@/components/planner/planner-provider'
import { RewardPanel } from '@/components/planner/reward-panel'
import { TaskList } from '@/components/planner/task-list'

export default function Page() {
  return (
    <PlannerProvider>
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 md:px-8 lg:grid-cols-[minmax(0,1fr)_400px]">
        <main className="flex min-w-0 flex-col gap-8">
          <AppHeader />
          <FocusCard />
          <BrainDump />
          <TaskList />
          <RewardPanel />
        </main>
        <div className="lg:sticky lg:top-8 lg:self-start">
          <AssistantPanel />
        </div>
      </div>
    </PlannerProvider>
  )
}
