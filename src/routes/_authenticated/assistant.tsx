import { createFileRoute, Link, Outlet, useNavigate } from "@tanstack/react-router";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { MessageSquare, Plus, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { listAssistantThreads, createAssistantThread } from "@/lib/assistant.functions";
import { toast } from "sonner";
export const Route = createFileRoute("/_authenticated/assistant")({
  head: () => ({
    meta: [
      { title: "Vyapar AI — LocalBiz Portal" },
      { name: "description", content: "Find local products and shop addresses with Vyapar AI." },
      { property: "og:title", content: "Vyapar AI — LocalBiz Portal" },
      { property: "og:description", content: "Your local shopping and business assistant." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AssistantLayout,
});
function AssistantLayout() {
  const list = useServerFn(listAssistantThreads),
    create = useServerFn(createAssistantThread),
    navigate = useNavigate();
  const threads = useQuery({ queryKey: ["assistant-threads"], queryFn: () => list() });
  const newChat = useMutation({
    mutationFn: () => create(),
    onSuccess: async (data) => {
      await threads.refetch();
      await navigate({ to: "/assistant/$threadId", params: { threadId: data.id } });
    },
    onError: () => toast.error("Could not start a conversation."),
  });
  return (
    <div className="container-page py-8">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <p className="eyebrow">Local business assistant</p>
          <h1 className="mt-1 text-3xl font-bold text-navy">Vyapar AI</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Find products, discover shop addresses, and get practical guidance.
          </p>
        </div>
        <Button onClick={() => newChat.mutate()} disabled={newChat.isPending}>
          <Plus />
          New chat
        </Button>
      </div>
      <div className="grid gap-5 lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="card-surface p-4">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Your conversations
          </p>
          <nav aria-label="Conversations" className="flex max-h-96 gap-2 overflow-auto lg:flex-col">
            {threads.data?.map((t) => (
              <Link
                key={t.id}
                to="/assistant/$threadId"
                params={{ threadId: t.id }}
                className="flex min-w-36 items-center gap-2 rounded-lg p-3 text-sm hover:bg-muted"
                activeProps={{ className: "bg-primary-soft text-primary" }}
              >
                <MessageSquare className="size-4 shrink-0" />
                <span className="truncate">{t.title}</span>
              </Link>
            ))}
          </nav>
          {threads.isError && (
            <Button variant="outline" onClick={() => void threads.refetch()}>
              Retry conversations
            </Button>
          )}
          <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
            Chats are saved to your account. Shared demo accounts are not private personal accounts.
            Do not enter passwords or payment details.
          </p>
          <Link
            to="/marketplace"
            className="mt-4 flex items-center gap-2 text-sm font-medium text-primary"
          >
            Browse marketplace
            <ArrowRight className="size-4" />
          </Link>
        </aside>
        <Outlet />
      </div>
    </div>
  );
}
