import { useEffect, useRef, useState } from "react";
import { analyzeProjectRequest } from "./services/api";
import mockAnalysis from "./mocks/mockAnalysis";
import "./App.css";

function App() {
  const [requestText, setRequestText] = useState("");
  const [connection, setConnection] = useState("idle");
  const [error, setError] = useState("");
  const [analysis, setAnalysis] = useState(null);
  const [draftBrief, setDraftBrief] = useState(null);
  const [checklist, setChecklist] = useState([]);
  const [copyMessage, setCopyMessage] = useState("");
  const [includeChecklist, setIncludeChecklist] = useState(true);
  const [includeProposed, setIncludeProposed] = useState(false);

  const heroRef = useRef(null);
  const workspaceRef = useRef(null);
  const resultsRef = useRef(null);

  const [heroVisible, setHeroVisible] = useState(true);
  const [resultsVisible, setResultsVisible] = useState(false);
  const [heroPassed, setHeroPassed] = useState(false);

  // const showCompactWorkspace =
  //   !heroVisible && !resultsVisible && requestText.trim().length > 0;
  const showCompactWorkspace = heroPassed && requestText.trim().length > 0;
  
  useEffect(() => {
  const hero = heroRef.current;
  const results = resultsRef.current;

  if (!hero) return;

  const updateVisibility = () => {
    const heroBottom = hero.getBoundingClientRect().bottom;
    const resultsTop = results
      ? results.getBoundingClientRect().top
      : Infinity;

    setHeroPassed(heroBottom < 80 && resultsTop > 100);
  };

  updateVisibility();

  window.addEventListener("scroll", updateVisibility, {
    passive: true,
  });

  window.addEventListener("resize", updateVisibility);

  return () => {
    window.removeEventListener("scroll", updateVisibility);
    window.removeEventListener("resize", updateVisibility);
  };
}, [analysis]);


  //mock analysis

// const handleAnalyze = async () => {
//   if (connection === "checking") return;

//   setError("");
//   setCopyMessage("");
//   setAnalysis(null);
//   setDraftBrief(null);

//   if (requestText.trim().length < 20) {
//     setError("Please enter a project request with at least 20 characters.");
//     return;
//   }

//   try {
//     setConnection("checking");

//     // Mock mode is allowed only during local development.
//     const useMockAnalysis =
//       import.meta.env.DEV &&
//       import.meta.env.VITE_ENABLE_MOCK_ANALYSIS === "true";

//     const data = useMockAnalysis ? {success: true, analysis: mockAnalysis,} : await analyzeProjectRequest(requestText.trim());

//     if (!data.success || !data.analysis) {
//       throw new Error(data.message || "Analysis could not be completed.");
//     }

//     setAnalysis(data.analysis);

//     setDraftBrief({
//       ...data.analysis.draft_brief,
//       proposed_deliverables:
//         data.analysis.draft_brief.proposed_deliverables || [],
//     });

//     setChecklist(
//       (data.analysis.checklist || []).map(() => false)
//     );

//     setConnection("connected");
//   } catch (err) {
//     setConnection("error");

//     const validationErrors = err.response?.data?.errors;
//     const requestError = validationErrors?.request_text?.[0];

//     let errorMessage =
//       requestError ||
//       err.response?.data?.message ||
//       "Unable to analyze the request. Please try again.";

//     if (!err.response && err.request) {
//       errorMessage =
//         "Unable to connect to the server. Please check your internet connection or try again later.";
//     }

//     setError(errorMessage);
//   } finally {
//     setConnection((current) =>
//       current === "checking" ? "idle" : current
//     );
//   }
// };


const handleAnalyze = async () => {
  // Prevent duplicate submissions.
  if (connection === "checking") return;

  setError("");
  setCopyMessage("");
  setAnalysis(null);
  setDraftBrief(null);

  if (requestText.trim().length < 20) {
    setError("Please enter a project request with at least 20 characters.");
    return;
  }

  try {
    setConnection("checking");

    const data = await analyzeProjectRequest(requestText.trim());

    if (!data.success || !data.analysis) {
      throw new Error(data.message || "Analysis could not be completed.");
    }

    setAnalysis(data.analysis);

    setDraftBrief({
      ...data.analysis.draft_brief,
      proposed_deliverables:
        data.analysis.draft_brief.proposed_deliverables || [],
    });

    setChecklist(
      (data.analysis.checklist || []).map(() => false)
    );

    setConnection("connected");
    } catch (err) {
    setConnection("error");

    const status = err.response?.status;
    const responseData = err.response?.data;

    const validationErrors = responseData?.errors;
    const requestError = validationErrors?.request_text?.[0];

    let errorMessage;

    if (requestError) {
      // Input validation error
      errorMessage = requestError;

    } else if (status === 429) {
      // Gemini API quota / rate limit
      errorMessage =
        "Our AI service has reached its usage limit. Please try again later.";

    } else if (status === 502 || status === 503) {
      // AI provider temporarily unavailable
      errorMessage =
        "Our AI service is temporarily unavailable due to high demand. Please try again in a little while.";

    } else if (status >= 500) {
      // Other backend errors
      errorMessage =
        "Something went wrong on our server. Please try again later.";

    } else if (status >= 400) {
      // Other client errors
      errorMessage =
        responseData?.message ||
        "Your request could not be processed. Please check your input.";

    } else if (!err.response && err.request) {
      // No HTTP response received
      errorMessage =
        "Unable to reach the BriefReady server. Please check your connection and try again.";

    } else {
      // Unexpected errors
      errorMessage =
        "An unexpected error occurred. Please try again.";
    }

    setError(errorMessage);
  } finally {
    setConnection((current) =>
      current === "checking" ? "idle" : current
    );
  }
};


  // Update ordinary text fields.
  const updateBrief = (field, value) => {
    setDraftBrief((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  // Preserve newlines and empty lines while editing.
  const updateBriefList = (field, value) => {
    setDraftBrief((previous) => ({
      ...previous,
      [field]: value.split("\n"),
    }));
  };

  // Convert list fields into clean text when copying/exporting.
  const cleanList = (items) =>
    (items || [])
      .map((item) => item.trim())
      .filter(Boolean);

  const toggleChecklist = (index) => {
    setChecklist((previous) =>
      previous.map((checked, i) =>
        i === index ? !checked : checked
      )
    );
  };

  const getBriefText = () => {
    if (!draftBrief) return "";

    const list = (items) =>
      cleanList(items).map((item) => `- ${item}`).join("\n");

    return `
PROJECT BRIEF

PROJECT OVERVIEW
${draftBrief.project_overview || "Not specified"}

OBJECTIVES
${list(draftBrief.objectives)}

CONFIRMED SCOPE
${list(draftBrief.confirmed_scope)}

SCOPE TO CONFIRM
${list(draftBrief.scope_to_confirm)}

CONFIRMED DELIVERABLES
${list(draftBrief.deliverables)}

PROPOSED DELIVERABLES (OPTIONAL - NOT APPROVED)
${list(draftBrief.proposed_deliverables)}

TIMELINE
${draftBrief.timeline || "To be confirmed"}

CONSTRAINTS
${list(draftBrief.constraints)}
`.trim();
  };

  const copyBrief = async () => {
    try {
      await navigator.clipboard.writeText(getBriefText());
      setCopyMessage("Project brief copied successfully.");
    } catch {
      setCopyMessage("Unable to copy. Please copy the brief manually.");
    }
  };

  const copyQuestions = async () => {
    try {
      const questions = (analysis?.client_questions || [])
        .map((item) => `[${item.priority}] ${item.question}`)
        .join("\n");

      await navigator.clipboard.writeText(questions);
      setCopyMessage("Client questions copied successfully.");
    } catch {
      setCopyMessage("Unable to copy the questions.");
    }
  };

  const confirmedCount =
    analysis?.requirements?.filter(
      (item) => item.status === "confirmed"
    ).length || 0;

  const unclearCount =
    analysis?.requirements?.filter(
      (item) => item.status === "unclear"
    ).length || 0;

  const missingCount = analysis?.missing_decisions?.length || 0;

  const completedTasks = checklist.filter(Boolean).length;

  return (
    <div className="app">
      <header className="navbar">
        <a className="brand" href="/">
          <span className="brand-mark">B</span>
          BriefReady
        </a>

        <div className={`connection ${connection}`}>
          <span className="connection-dot"></span>
          {connection === "connected"
            ? "Analysis completed"
            : connection === "checking"
              ? "Analyzing request"
              : connection === "error"
                ? "Analysis failed"
                : "AI analysis ready"}
        </div>
      </header>

      <main className="main">
            <div className="intro-stack">
        <section className="hero" ref={heroRef}>
          <span className="eyebrow">
            AI-POWERED PROJECT CLARITY
          </span>

          <h1>
            Turn vague requests into
            <span> clear project briefs.</span>
          </h1>

          <p>
            Stop guessing what your clients mean.
            Identify confirmed requirements, uncover
            missing details, and prepare your next
            project with confidence.
          </p>
        </section>
            
        <section className="workspace" ref={workspaceRef}>
          <div className="workspace-heading">
            <div>
              <h2>Start with a client request</h2>
              <p>Paste the original project message below.</p>
            </div>

            <span className="step-label">STEP 01</span>
          </div>

          <textarea
            className="request-input"
            value={requestText}
            onChange={(event) => setRequestText(event.target.value)}
            placeholder="Example: Build a modern website for my business. It should have a homepage, services and contact section. Make it attractive and complete it ASAP..."
            rows={7}
            maxLength={12000}
            disabled={connection === "checking"}
          />

          <div className="input-meta">
            <span>We preserve your original wording.</span>
            <span>{requestText.length}/12000</span>
          </div>

          <div className="workspace-footer">
            <span>Minimum 20 characters required.</span>

            <button
              className="primary-button"
              onClick={handleAnalyze}
              disabled={connection === "checking"}
            >
              {connection === "checking"
                ? "Analyzing with AI..."
                : "Analyze project request"}
            </button>
          </div>

          {connection === "checking" && (
            <div className="loading-message">
              <span className="loading-spinner"></span>
              Gemini is analyzing your project request.
              This may take a few seconds.
            </div>
          )}

          {error && (
            <div className="api-message error" role="alert">
              {error}
            </div>
          )}
        </section>
            </div>


<div
  className={`compact-workspace ${
    showCompactWorkspace ? "compact-workspace-visible" : ""
  }`}
  aria-hidden={!showCompactWorkspace}
>
  <div className="compact-workspace-content">
    <div className="compact-workspace-info">
      <span className="compact-brand">BriefReady</span>
      <span className="compact-request">
        {requestText.length > 90
          ? `${requestText.slice(0, 90)}...`
          : requestText}
      </span>
    </div>

    <button
      type="button"
      className="compact-edit-button"
      tabIndex={showCompactWorkspace ? 0 : -1}
      onClick={() => {
        workspaceRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }}
    >
      Edit request
    </button>
  </div>
</div>


        {analysis && (
          <section className="results" aria-live="polite" ref={resultsRef}>
            <div className="results-heading">
              <div>
                <span className="eyebrow">ANALYSIS COMPLETE</span>
                <h2>Your project breakdown</h2>
                <p>
                  Review what is confirmed, what needs clarification,
                  and what decisions are still missing.
                </p>
              </div>

              <span className="success-label">Ready for review</span>
            </div>

            <div className="summary-grid">
              <div className="summary-card confirmed-card">
                <strong>{confirmedCount}</strong>
                <span>Confirmed requirements</span>
              </div>

              <div className="summary-card unclear-card">
                <strong>{unclearCount}</strong>
                <span>Unclear requirements</span>
              </div>

              <div className="summary-card missing-card">
                <strong>{missingCount}</strong>
                <span>Missing decisions</span>
              </div>
            </div>

            <section className="result-section">
              <div className="section-heading">
                <div>
                  <span className="step-label">STEP 02</span>
                  <h3>Original client request</h3>
                </div>
              </div>

              <div className="original-request">
                {requestText}
              </div>
            </section>

            <section className="result-section">
              <div className="section-heading">
                <div>
                  <span className="step-label">STEP 03</span>
                  <h3>Requirement analysis</h3>
                  <p>Each requirement includes supporting evidence.</p>
                </div>
              </div>

              <div className="requirement-list">
                {analysis.requirements?.map((item, index) => (
                  <article className="requirement-card" key={index}>
                    <div className="requirement-top">
                      <div>
                        <h4>{item.title}</h4>
                        <span className="category-label">
                          {item.category}
                        </span>
                      </div>

                      <span className={`status-badge ${item.status}`}>
                        {item.status}
                      </span>
                    </div>

                    <p>{item.explanation}</p>

                    <div className="evidence">
                      <span>Evidence from request</span>
                      <blockquote>{item.evidence}</blockquote>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section className="result-section">
              <div className="section-heading">
                <div>
                  <span className="step-label">STEP 04</span>
                  <h3>Ambiguous wording</h3>
                  <p>These phrases need a clearer definition.</p>
                </div>
              </div>

              {analysis.ambiguous_items?.length ? (
                <div className="detail-list">
                  {analysis.ambiguous_items.map((item, index) => (
                    <article className="detail-card" key={index}>
                      <strong>“{item.phrase}”</strong>
                      <p>{item.reason}</p>
                      <div className="suggestion">
                        <b>Clarification:</b> {item.question}
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <p className="empty-state">
                  No ambiguous phrases identified.
                </p>
              )}
            </section>

            <section className="result-section">
              <div className="section-heading">
                <div>
                  <span className="step-label">STEP 05</span>
                  <h3>Missing decisions</h3>
                  <p>Information that the client has not yet specified.</p>
                </div>
              </div>

              {analysis.missing_decisions?.length ? (
                <div className="detail-list">
                  {analysis.missing_decisions.map((item, index) => (
                    <article className="detail-card" key={index}>
                      <h4>{item.decision}</h4>
                      <p>{item.reason}</p>
                      <div className="suggestion">
                        <b>Ask the client:</b> {item.question}
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <p className="empty-state">
                  No missing decisions identified.
                </p>
              )}
            </section>

            {draftBrief && (
              <section className="result-section brief-section">
                <div className="section-heading">
                  <div>
                    <span className="step-label">STEP 06</span>
                    <h3>Editable project brief</h3>
                    <p>
                      Review and edit this draft before sharing it.
                    </p>
                  </div>

                  <button className="secondary-button" onClick={copyBrief}>
                    Copy brief
                  </button>
                </div>

                <div className="brief-editor">
                  <div className="brief-field">
                    <label htmlFor="project-overview">
                      Project overview
                    </label>

                    <textarea
                      id="project-overview"
                      value={draftBrief.project_overview || ""}
                      onChange={(event) =>
                        updateBrief("project_overview", event.target.value)
                      }
                      rows={4}
                    />
                  </div>

                  {[
                    ["objectives", "Objectives"],
                    ["confirmed_scope", "Confirmed scope"],
                    ["scope_to_confirm", "Scope to confirm"],
                    ["deliverables", "Confirmed deliverables"],
                    ["constraints", "Constraints"],
                  ].map(([field, label]) => (
                    <div className="brief-field" key={field}>
                      <label htmlFor={`brief-${field}`}>{label}</label>

                      <textarea
                        id={`brief-${field}`}
                        value={(draftBrief[field] || []).join("\n")}
                        onChange={(event) =>
                          updateBriefList(field, event.target.value)
                        }
                        rows={Math.max(
                          3,
                          (draftBrief[field] || []).length + 1
                        )}
                        placeholder="Enter one item per line"
                      />
                    </div>
                  ))}

                  <div className="proposed-deliverables">
                    <div className="proposed-heading">
                      <label htmlFor="brief-proposed-deliverables">
                        Proposed deliverables
                      </label>

                      <span className="optional-badge">Optional</span>
                    </div>

                    <p className="proposed-description">
                      AI-generated suggestions only. These have not been
                      explicitly requested or approved by the client.
                      Review and edit them before including them in the project scope.
                    </p>

                    <textarea
                      id="brief-proposed-deliverables"
                      value={(draftBrief.proposed_deliverables || []).join("\n")}
                      onChange={(event) =>
                        updateBriefList(
                          "proposed_deliverables",
                          event.target.value
                        )
                      }
                      rows={Math.max(
                        3,
                        (draftBrief.proposed_deliverables || []).length + 1
                      )}
                      placeholder="Optional suggestions will appear here."
                    />
                  </div>

                  <div className="brief-field">
                    <label htmlFor="brief-timeline">Timeline</label>

                    <textarea
                      id="brief-timeline"
                      value={draftBrief.timeline || ""}
                      onChange={(event) =>
                        updateBrief("timeline", event.target.value)
                      }
                      rows={2}
                      placeholder="Enter project timeline"
                    />
                  </div>
                </div>
              </section>
            )}

            <section className="result-section">
              <div className="section-heading">
                <div>
                  <span className="step-label">STEP 07</span>
                  <h3>Deliverables checklist</h3>
                  <p>
                    {completedTasks} of {checklist.length} tasks completed.
                  </p>
                </div>
              </div>

              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{
                    width: checklist.length
                      ? `${(completedTasks / checklist.length) * 100}%`
                      : "0%",
                  }}
                ></div>
              </div>

              <div className="checklist">
                {analysis.checklist?.map((item, index) => (
                  <label className="checklist-item" key={index}>
                    <input
                      type="checkbox"
                      checked={checklist[index] || false}
                      onChange={() => toggleChecklist(index)}
                    />
                    <span>{item}</span>
                  </label>
                ))}
              </div>
            </section>

            <section className="result-section">
              <div className="section-heading">
                <div>
                  <span className="step-label">STEP 08</span>
                  <h3>Questions for the client</h3>
                  <p>Prioritized questions to resolve uncertainty.</p>
                </div>

                <button
                  className="secondary-button"
                  onClick={copyQuestions}
                >
                  Copy questions
                </button>
              </div>

              <div className="question-list">
                {analysis.client_questions?.map((item, index) => (
                  <article className="question-card" key={index}>
                    <div className="requirement-top">
                      <strong>{item.question}</strong>
                      <span
                        className={`priority-badge ${item.priority.toLowerCase()}`}
                      >
                        {item.priority}
                      </span>
                    </div>
                    <p>{item.reason}</p>
                  </article>
                ))}
              </div>
            </section>

            <section className="result-section export-section no-print">
              <div className="section-heading">
                <div>
                  <span className="step-label">STEP 09</span>
                  <h3>Export project brief</h3>
                  <p>
                    Prepare a formatted document using your reviewed and edited content.
                  </p>
                </div>
              </div>

              <div className="export-options">
                <label>
                  <input
                    type="checkbox"
                    checked={includeChecklist}
                    onChange={(event) => setIncludeChecklist(event.target.checked)}
                  />
                  Include deliverables checklist
                </label>

                <label>
                  <input
                    type="checkbox"
                    checked={includeProposed}
                    onChange={(event) => setIncludeProposed(event.target.checked)}
                  />
                  Include proposed deliverables (not approved)
                </label>
              </div>

              <button
                type="button"
                className="primary-button export-button"
                onClick={() => window.print()}
              >
                Save project brief as PDF
              </button>

              <p className="export-hint">
                Your browser's print window will open. Choose "Save as PDF" as the destination.
              </p>
            </section>

            {copyMessage && (
              <div className="copy-message" role="status">
                {copyMessage}
              </div>
            )}

            <div className="results-footer">
              <p>
                AI-generated content should be reviewed before
                sharing with your client.
              </p>

              <button
                className="secondary-button"
                onClick={() => {
                  setAnalysis(null);
                  setDraftBrief(null);
                  setChecklist([]);
                  setCopyMessage("");
                  setError("");
                  setConnection("idle");
                }}
              >
                Start a new analysis
              </button>
            </div>

            {/* Printable document — visible only when exporting */}
            <div className="pdf-document">
              <header className="pdf-header">
                <div className="pdf-brand">B <span>BriefReady</span></div>
                <span className="pdf-draft-label">DRAFT · FOR REVIEW</span>
              </header>

              <h1>Project Brief</h1>

              <p className="pdf-subtitle">
                AI-assisted project analysis and documentation
              </p>

              <div className="pdf-notice">
                This document is a draft prepared from the client's original request.
                Review all details and resolve outstanding questions before agreeing
                on the project scope.
              </div>

              <section className="pdf-section">
                <h2>01. Project Overview</h2>
                <p>{draftBrief.project_overview || "Not specified"}</p>
              </section>

              <section className="pdf-section">
                <h2>02. Objectives</h2>
                {cleanList(draftBrief.objectives).length ? (
                  <ul>
                    {cleanList(draftBrief.objectives).map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                ) : <p>Not specified</p>}
              </section>

              <section className="pdf-section">
                <h2>03. Confirmed Scope</h2>
                {cleanList(draftBrief.confirmed_scope).length ? (
                  <ul>
                    {cleanList(draftBrief.confirmed_scope).map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                ) : <p>No confirmed scope specified</p>}
              </section>

              <section className="pdf-section">
                <h2>04. Scope Requiring Confirmation</h2>
                {cleanList(draftBrief.scope_to_confirm).length ? (
                  <ul>
                    {cleanList(draftBrief.scope_to_confirm).map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                ) : <p>None specified</p>}
              </section>

              <section className="pdf-section">
                <h2>05. Confirmed Deliverables</h2>
                {cleanList(draftBrief.deliverables).length ? (
                  <ul>
                    {cleanList(draftBrief.deliverables).map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                ) : <p>None specified</p>}
              </section>

              {includeProposed && cleanList(draftBrief.proposed_deliverables).length > 0 && (
                <section className="pdf-section">
                  <h2>06. Proposed Deliverables — Not Approved</h2>
                  <p className="pdf-notice">
                    These are optional AI-generated suggestions. They are not part
                    of the confirmed project scope unless explicitly agreed upon.
                  </p>
                  <ul>
                    {cleanList(draftBrief.proposed_deliverables).map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </section>
              )}

              <section className="pdf-section">
                <h2>07. Timeline</h2>
                <p>{draftBrief.timeline || "To be confirmed"}</p>
              </section>

              <section className="pdf-section">
                <h2>08. Constraints</h2>
                {cleanList(draftBrief.constraints).length ? (
                  <ul>
                    {cleanList(draftBrief.constraints).map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                ) : <p>None specified</p>}
              </section>

              <section className="pdf-section">
                <h2>09. Client Clarification Questions</h2>
                {analysis.client_questions?.length ? (
                  <ol>
                    {analysis.client_questions.map((item, index) => (
                      <li key={index}>
                        <strong>[{item.priority}] {item.question}</strong>
                        <p>{item.reason}</p>
                      </li>
                    ))}
                  </ol>
                ) : <p>No questions generated</p>}
              </section>

              {includeChecklist && (
                <section className="pdf-section">
                  <h2>10. Deliverables Checklist</h2>
                  {analysis.checklist?.length ? (
                    <ul className="pdf-checklist">
                      {analysis.checklist.map((item, index) => (
                        <li key={index}>
                          [{checklist[index] ? "Completed" : "Pending"}] {item}
                        </li>
                      ))}
                    </ul>
                  ) : <p>No checklist items</p>}
                </section>
              )}

              <footer className="pdf-footer">
                <p>
                  This is an AI-assisted draft for review and discussion.
                  Final project scope, deliverables and timeline require mutual agreement.
                </p>
                <strong>Generated with BriefReady</strong>
              </footer>
            </div>
          </section>
        )}

        <footer className="footer">
          BriefReady · Built to bring clarity to every project.
        </footer>
      </main>
    </div>
  );
}

export default App;
