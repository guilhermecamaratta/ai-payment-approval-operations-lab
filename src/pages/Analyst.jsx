import React, { useEffect, useRef, useState } from "react";
import { ArrowUp, Bot, ShieldCheck } from "lucide-react";
import { askAnalyst, fetchLiveStatus } from "../lib/runtime.js";
import { suggestions } from "../lib/guided.js";
import { AnalystMap } from "../deck/Slides.jsx";

const label = (key) => key.replace(/([A-Z])/g, " $1").toLowerCase();
function Evidence({ result }) {
  const plain = Object.entries(result).filter(
    ([, value]) => !Array.isArray(value),
  );
  const lists = Object.entries(result).filter(([, value]) =>
    Array.isArray(value),
  );
  return (
    <>
      <dl>
        {plain.map(([key, value]) => (
          <div key={key}>
            <dt>{label(key)}</dt>
            <dd>
              {typeof value === "boolean"
                ? value
                  ? "yes"
                  : "no"
                : String(value)}
            </dd>
          </div>
        ))}
      </dl>
      {lists.map(([key, value]) => (
        <div key={key} className="evidence-table" data-scroll>
          <table>
            <thead>
              <tr>
                {Object.keys(value[0]).map((name) => (
                  <th key={name}>{label(name)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {value.map((row, index) => (
                <tr key={index}>
                  {Object.values(row).map((cell, at) => (
                    <td key={at}>{String(cell)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </>
  );
}

function Chat() {
  const [question, setQuestion] = useState("");
  const [log, setLog] = useState([]);
  const [busy, setBusy] = useState(false);
  const [live, setLive] = useState(false);
  const last = useRef(null);
  useEffect(() => {
    fetchLiveStatus().then(setLive);
  }, []);
  useEffect(() => {
    last.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  }, [log]);
  async function ask(text) {
    if (busy) return;
    setBusy(true);
    setQuestion("");
    try {
      const reply = await askAnalyst(text);
      setLog((current) => [...current, { question: text, reply }]);
    } catch (error) {
      setLog((current) => [
        ...current,
        { question: text, error: error.message },
      ]);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="chat">
      <p className="chat-mode">
        <Bot size={18} />
        <span>
          {live ? (
            <>
              <b>Live mode.</b> A language model picks the tools and writes the
              answer. Check the evidence.
            </>
          ) : (
            <>
              <b>Guided mode.</b> Fixed rules pick a calculation and a template
              explains it. No AI model is called.
            </>
          )}
        </span>
      </p>
      <div className="chat-log" aria-live="polite">
        {log.map((item, index) => (
          <article
            key={index}
            className="turn"
            ref={index === log.length - 1 ? last : null}
          >
            <p className="turn-question">{item.question}</p>
            {item.error ? (
              <p className="turn-error" role="alert">
                {item.error}
              </p>
            ) : (
              <div className="turn-answer">
                <h3>{item.reply.topic}</h3>
                <p>{item.reply.answer}</p>
                {item.reply.tools.map((tool, at) => (
                  <details key={at}>
                    <summary>
                      Evidence from <code>{tool.name}</code>
                    </summary>
                    <Evidence result={tool.result} />
                  </details>
                ))}
                <ol>
                  {item.reply.steps.map((step, at) => (
                    <li key={at}>{step}</li>
                  ))}
                </ol>
                <small>{item.reply.label}</small>
              </div>
            )}
          </article>
        ))}
      </div>
      <div className="chat-suggestions">
        <h3>{log.length ? "Ask something else" : "Try a question"}</h3>
        {suggestions.map((text) => (
          <button
            type="button"
            key={text}
            disabled={busy}
            onClick={() => ask(text)}
          >
            {text}
          </button>
        ))}
      </div>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (question.trim().length >= 4) ask(question.trim());
        }}
      >
        <label className="sr-only" htmlFor="question">
          Your question
        </label>
        <input
          id="question"
          value={question}
          maxLength={1200}
          autoComplete="off"
          placeholder="Ask about approval, declines or the plan"
          onChange={(event) => setQuestion(event.target.value)}
        />
        <button
          type="submit"
          aria-label="Ask"
          disabled={busy || question.trim().length < 4}
        >
          <ArrowUp size={20} />
        </button>
      </form>
      <p className="chat-limit">
        <ShieldCheck size={17} />
        Read-only. It cannot approve payments, change rules or contact anyone.
      </p>
    </div>
  );
}

export default function Analyst({ panel = false }) {
  if (panel) return <Chat />;
  return (
    <main className="page">
      <header className="page-head">
        <h1>Ask the analyst</h1>
        <p>
          Questions about this study only. Every answer comes with the
          calculation behind it.
        </p>
      </header>
      <div className="analyst-page">
        <section className="card">
          <Chat />
        </section>
        <section className="card">
          <h2>How it works</h2>
          <AnalystMap />
        </section>
      </div>
    </main>
  );
}
