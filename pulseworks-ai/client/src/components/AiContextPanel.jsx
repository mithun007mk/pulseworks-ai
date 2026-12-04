import React, { useState } from "react";
import {
  askDocumentsRequest,
  summarizeTaskRequest,
} from "../services/taskService";

export default function AiContextPanel({ task }) {
  const [summary, setSummary] = useState("");
  const [summarizing, setSummarizing] = useState(false);

  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [sources, setSources] = useState([]);
  const [asking, setAsking] = useState(false);
  const [askError, setAskError] = useState("");

  const handleSummarize = async () => {
    setSummarizing(true);
    try {
      const data = await summarizeTaskRequest(task._id);
      setSummary(data.summary);
    } catch (err) {
      setSummary(err.message || "Unable to generate summary.");
    } finally {
      setSummarizing(false);
    }
  };

  const handleAsk = async (e) => {
    e.preventDefault();
    setAskError("");
    if (!question.trim()) return;

    setAsking(true);
    try {
      const data = await askDocumentsRequest(task._id, question.trim());
      setAnswer(data.answer);
      setSources(data.sources || []);
    } catch (err) {
      setAskError(err.message || "Unable to answer question.");
    } finally {
      setAsking(false);
    }
  };

  const defaultSources =
    task.attachments?.length > 0
      ? task.attachments.map((a) => a.originalName).join(", ")
      : "Task brief";

  return (
    <aside className="context-column">
      <div className="context-card">
        <h3 className="section-subtitle">AI summary</h3>
        <button
          type="button"
          className="btn-primary btn-sm"
          onClick={handleSummarize}
          disabled={summarizing}
        >
          {summarizing ? "Summarising..." : "Summarise"}
        </button>

        <div className="summary-preview">
          {summary ? (
            <p className="summary-text">{summary}</p>
          ) : (
            <p className="muted-text">
              Click Summarise to synthesize this task's scope, status, and
              attachments.
            </p>
          )}
        </div>
      </div>

      <div className="context-card">
        <h3 className="section-subtitle">Ask your documents</h3>
        <form className="ask-form" onSubmit={handleAsk}>
          <input
            type="text"
            className="form-input"
            placeholder="Question"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
          />
          <button
            type="submit"
            className="btn-primary btn-sm"
            disabled={asking}
          >
            {asking ? "..." : "Ask"}
          </button>
        </form>

        {askError && <p className="field-error">{askError}</p>}

        <div className="ask-answer-box">
          {answer ? (
            <p className="summary-text">{answer}</p>
          ) : (
            <p className="muted-text">
              Ask about deadlines, priority, deliverables, or uploaded files.
            </p>
          )}
        </div>

        <div className="sources-footer">
          Sources: {sources.length > 0 ? sources.join(", ") : defaultSources}
        </div>
      </div>
    </aside>
  );
}
