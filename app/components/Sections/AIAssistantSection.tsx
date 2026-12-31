"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Send } from "lucide-react";
import { answer, type Answer } from "../../lib/answers";
import type { DestinationId } from "../../types/agent";

const SUGGESTIONS = ["What is Sujith’s strongest project?", "Which projects use FastAPI?", "Has Sujith worked with robots?", "What is Sujith studying?"];

export function AIAssistantSection({ onOpen }: { onOpen: (id: DestinationId, projectId?: string) => void }) {
  const [entries, setEntries] = useState<{ question: string; reply: Answer }[]>([]);
  const [question, setQuestion] = useState("");
  const last = useRef<HTMLLIElement>(null);
  useEffect(() => { last.current?.scrollIntoView({ block: "nearest" }); }, [entries]);

  function ask(text: string) {
    if (!text.trim()) return;
    setEntries(items => [...items, { question: text.trim(), reply: answer(text) }]);
    setQuestion("");
  }

  return (
    <div className="prose-panel ask">
      <p>I match your question to facts on this site. I’m not a language model, so short, direct questions work best.</p>
      <ol aria-live="polite">
        {entries.map(({ question: asked, reply }, index) => (
          <li key={index} ref={index === entries.length - 1 ? last : undefined}>
            <p className="asked">{asked}</p>
            <p>{reply.text}</p>
            {reply.section && <button className="text-link" onClick={() => onOpen(reply.section!, reply.projectId)}>{reply.action}</button>}
          </li>
        ))}
      </ol>
      <div className="choices">
        {SUGGESTIONS.map(text => <button key={text} onClick={() => ask(text)}>{text}</button>)}
      </div>
      <form onSubmit={(event: FormEvent) => { event.preventDefault(); ask(question); }}>
        <input aria-label="Your question" placeholder="Ask about projects, skills or education" maxLength={200} value={question} onChange={event => setQuestion(event.target.value)} />
        <button className="send-button" disabled={!question.trim()}><Send size={17} /> Ask</button>
      </form>
    </div>
  );
}
