import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { z } from "zod";
import { Link } from "@tanstack/react-router";
import { MapPin, ExternalLink, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputTextarea,
  PromptInputFooter,
  PromptInputSubmit,
} from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { getAssistantMessages } from "@/lib/assistant.functions";
import {
  locationSearchUrl,
  partsSchema,
  type AssistantMessage,
  type ShopMatch,
} from "@/lib/assistant";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
export const Route = createFileRoute("/_authenticated/assistant/$threadId")({
  component: ThreadPage,
});
function ThreadPage() {
  const { threadId } = Route.useParams();
  return <ThreadChat key={threadId} threadId={threadId} />;
}
function ThreadChat({ threadId }: { threadId: string }) {
  const get = useServerFn(getAssistantMessages),
    cache = useQueryClient(),
    { isSeller } = useAuth();
  const saved = useQuery({
    queryKey: ["assistant-messages", threadId],
    queryFn: () => get({ data: { threadId } }),
  });
  const [messages, setMessages] = useState<AssistantMessage[]>([]),
    [status, setStatus] = useState<"ready" | "submitted" | "streaming">("ready"),
    [hint, setHint] = useState("Thinking…"),
    [error, setError] = useState(""),
    [text, setText] = useState("");
  const input = useRef<HTMLTextAreaElement>(null),
    busy = useRef(false);
  useEffect(() => {
    if (saved.data && !busy.current) setMessages(saved.data.messages);
  }, [saved.data]);
  useEffect(() => {
    input.current?.focus();
  }, []);
  async function send(question: string) {
    if (busy.current || !question.trim()) return;
    busy.current = true;
    setStatus("submitted");
    setError("");
    setText("");
    const id = crypto.randomUUID();
    setMessages((m) => [
      ...m,
      { id: crypto.randomUUID(), role: "user", parts: [{ type: "text", text: question }] },
      { id, role: "assistant", parts: [{ type: "text", text: "" }] },
    ]);
    input.current?.focus();
    let result = "",
      shops: ShopMatch[] = [],
      done = false;
    const update = () =>
      setMessages((m) =>
        m.map((x) =>
          x.id === id
            ? {
                ...x,
                parts: [
                  { type: "text", text: result },
                  { type: "shops", shops },
                ],
              }
            : x,
        ),
      );
    try {
      const { data } = await supabase.auth.getSession();
      if (!data.session) throw new Error("Please sign in again.");
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${data.session.access_token}`,
        },
        body: JSON.stringify({ threadId, text: question }),
      });
      if (!response.ok) {
        const body: unknown = await response.json();
        const parsed = z.object({ error: z.string() }).parse(body);
        throw new Error(parsed.error);
      }
      if (!response.body) throw new Error("No answer stream was received.");
      const reader = response.body.getReader(),
        decoder = new TextDecoder();
      let buffer = "";
      while (true) {
        const chunk = await reader.read();
        buffer += decoder.decode(chunk.value, { stream: !chunk.done });
        let newline;
        while ((newline = buffer.indexOf("\n")) >= 0) {
          const line = buffer.slice(0, newline);
          buffer = buffer.slice(newline + 1);
          if (!line) continue;
          const event: unknown = JSON.parse(line);
          const parsed = z
            .object({
              type: z.string(),
              text: z.string().optional(),
              message: z.string().optional(),
              shops: z.unknown().optional(),
            })
            .parse(event);
          if (parsed.type === "status") setHint(parsed.text ?? "Thinking…");
          if (parsed.type === "delta") {
            result += parsed.text ?? "";
            setStatus("streaming");
            update();
          }
          if (parsed.type === "shops") {
            const parts = partsSchema.parse([{ type: "shops", shops: parsed.shops }]);
            const part = parts[0];
            if (part?.type === "shops") shops = part.shops;
            update();
          }
          if (parsed.type === "error") setError(parsed.message ?? "Could not complete the answer.");
          if (parsed.type === "done") done = true;
        }
        if (chunk.done) break;
      }
      if (!done)
        setError(
          (e) => e || "This answer was not completed or saved. No automatic retry was made.",
        );
    } catch (e) {
      setError(e instanceof Error ? e.message : "The assistant is unavailable.");
      setText(question);
    } finally {
      busy.current = false;
      setStatus("ready");
      if (done) {
        await cache.invalidateQueries({ queryKey: ["assistant-messages", threadId] });
        await cache.invalidateQueries({ queryKey: ["assistant-threads"] });
      }
      input.current?.focus();
    }
  }
  const pending = status !== "ready";
  return (
    <section
      className="card-surface flex h-[min(780px,80dvh)] min-h-[500px] min-w-0 flex-col overflow-hidden"
      aria-label="Vyapar AI conversation"
    >
      <div className="flex items-center gap-3 border-b p-4">
        <span className="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground">
          <Store className="size-5" />
        </span>
        <div>
          <h2 className="font-semibold text-navy">
            {saved.data?.thread.title ?? "New conversation"}
          </h2>
          <p className="text-xs text-muted-foreground">
            {isSeller ? "Shopping & business guidance" : "Your local shopping guide"}
          </p>
        </div>
      </div>
      <Conversation className="min-h-0 flex-1">
        <ConversationContent>
          {saved.isPending && <Shimmer>Loading your conversation…</Shimmer>}
          {saved.isError && (
            <Button onClick={() => void saved.refetch()} variant="outline">
              Retry loading conversation
            </Button>
          )}
          {!saved.isPending && !messages.length && (
            <div className="py-8">
              <h3 className="text-lg font-semibold text-navy">What are you looking for?</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Enter a product to find matching shops and their listed locations.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {[
                  "Where can I buy an Ilkal saree?",
                  "Find shops selling jowar rotti",
                  ...(isSeller ? ["Help me write a product description"] : []),
                ].map((q) => (
                  <Button
                    key={q}
                    variant="outline"
                    className="h-auto whitespace-normal"
                    onClick={() => void send(q)}
                  >
                    {q}
                  </Button>
                ))}
              </div>
            </div>
          )}
          {messages.map((m) => (
            <Message key={m.id} from={m.role}>
              <MessageContent>
                {m.parts.map((p, i) =>
                  p.type === "text" ? (
                    <MessageResponse key={i}>{p.text}</MessageResponse>
                  ) : (
                    <div key={i} className="mt-3 grid gap-3">
                      {p.shops.length > 0 && (
                        <p className="text-xs font-semibold text-muted-foreground">
                          Potential product matches — confirm availability with the shop
                        </p>
                      )}
                      {p.shops.map((shop) => (
                        <div key={shop.id} className="rounded-xl border bg-background p-4">
                          <p className="font-semibold text-navy">
                            {shop.product} · ₹{shop.price.toLocaleString("en-IN")}
                          </p>
                          <p className="mt-1 text-sm">{shop.shop}</p>
                          <p className="mt-2 flex gap-2 text-sm text-muted-foreground">
                            <MapPin className="mt-0.5 size-4 shrink-0" />
                            {shop.address}
                          </p>
                          {shop.isDemo && (
                            <p className="mt-2 text-xs font-semibold text-warning">
                              DEMO DATA · sample shop, unverified address
                            </p>
                          )}
                          {shop.stock === 0 && (
                            <p className="mt-2 text-xs text-destructive">Out of stock</p>
                          )}
                          <div className="mt-3 flex flex-wrap gap-2">
                            <Button asChild variant="outline" size="sm">
                              <Link to="/shops/$slug" params={{ slug: shop.slug }}>
                                View shop
                              </Link>
                            </Button>
                            <Button asChild variant="ghost" size="sm">
                              <a
                                href={locationSearchUrl(shop)}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                {shop.isDemo ? "Search sample area" : "Open location"}
                                <ExternalLink className="size-3" />
                              </a>
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ),
                )}
              </MessageContent>
            </Message>
          ))}
          {pending && <Shimmer>{hint}</Shimmer>}
        </ConversationContent>
        <ConversationScrollButton />
      </Conversation>
      <div className="border-t p-4">
        {error && (
          <p role="alert" className="mb-3 text-sm text-destructive">
            {error}
          </p>
        )}
        {saved.data?.thread.generation_started_at && !pending && (
          <p className="mb-3 text-sm text-warning">
            An answer is still in progress. Reopen this conversation later; do not resend.
          </p>
        )}
        <PromptInput onSubmit={({ text: question }) => send(question)}>
          <PromptInputTextarea
            ref={input}
            aria-label="Ask Vyapar AI"
            placeholder="Enter a product or ask a question…"
            value={text}
            maxLength={1500}
            onChange={(e) => setText(e.target.value)}
            disabled={pending || saved.isPending || !!saved.data?.thread.generation_started_at}
          />
          <PromptInputFooter className="justify-between">
            <span className="text-[11px] text-muted-foreground">
              AI can make mistakes. Check shop information.
            </span>
            <PromptInputSubmit
              aria-label="Send question"
              status={status}
              disabled={
                pending ||
                !text.trim() ||
                saved.isPending ||
                !!saved.data?.thread.generation_started_at
              }
            />
          </PromptInputFooter>
        </PromptInput>
      </div>
    </section>
  );
}
