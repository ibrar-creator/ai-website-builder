
"use client";

import { useState, type CSSProperties } from "react";

type Device = "desktop" | "tablet" | "mobile";

const icons = {
  sparkles: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.45 4.55L18 9l-4.55 1.45L12 15l-1.45-4.55L6 9l4.55-1.45L12 3zm7 10l.75 2.25L22 16l-2.25.75L19 19l-.75-2.25L16 16l2.25-.75L19 13zM5 13l.9 2.1L8 16l-2.1.9L5 19l-.9-2.1L2 16l2.1-.9L5 13z"/></svg>
  ),
  plus: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
  ),
  undo: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 7l-5 5 5 5M4 12h9a6 6 0 016 6"/></svg>
  ),
  desktop: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/></svg>
  ),
  tablet: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="2" width="14" height="20" rx="2"/><path d="M11 18h2"/></svg>
  ),
  mobile: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/></svg>
  ),
  arrow: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
  ),
};

const templates = [
  { name: "Sage", label: "Wellness", accent: "#98c78a" },
  { name: "Studio", label: "Creative", accent: "#ec9bdb" },
  { name: "Launch", label: "Technology", accent: "#62b7dd" },
];

export default function Home() {
  const [prompt, setPrompt] = useState(
    "A calm, editorial website for a sustainable skincare brand",
  );
  const [projectName, setProjectName] = useState("Untitled project");
  const [device, setDevice] = useState<Device>("desktop");
  const [selectedTemplate, setSelectedTemplate] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [published, setPublished] = useState(false);
  const [history, setHistory] = useState<string[]>([]);

  const selected = templates[selectedTemplate];

  const generate = async () => {
    if (!prompt.trim()) return;
    setHistory((items) => [...items, prompt]);
    setIsGenerating(true);
    setPublished(false);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/generate`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt }),
        },
      );

      if (response.ok) {
        const result = await response.json();
        if (result.data?.id === "studio") setSelectedTemplate(1);
        if (result.data?.id === "launch") setSelectedTemplate(2);
        if (result.data?.id === "sage") setSelectedTemplate(0);
      }
    } catch {
      // The local preview remains usable even if the API is offline.
    } finally {
      window.setTimeout(() => setIsGenerating(false), 700);
    }
  };

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <button className="brand" aria-label="Canvas home">
          <span className="brand-mark">{icons.sparkles}</span>
          <span>Canvas</span>
        </button>

        <button className="new-project" onClick={() => {
          setPrompt("");
          setProjectName("Untitled project");
          setSelectedTemplate(0);
        }}>
          <span>{icons.plus}</span>
          New project
        </button>

        <nav className="project-list" aria-label="Projects">
          <p>Recent</p>
          <button className="project-row active">
            <span className="project-thumb thumb-sage" />
            <span>
              <strong>{projectName}</strong>
              <small>Edited just now</small>
            </span>
          </button>
          {history.slice(-2).map((item, index) => (
            <button className="project-row" key={`${item}-${index}`}>
              <span className="project-thumb thumb-small" />
              <span>
                <strong>Concept {index + 1}</strong>
                <small>Edited recently</small>
              </span>
            </button>
          ))}
        </nav>

        <button className="avatar" aria-label="Account">
          UH
        </button>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <input
            className="project-name"
            value={projectName}
            onChange={(event) => setProjectName(event.target.value)}
            aria-label="Project name"
          />
          <div className="topbar-actions">
            <button className="icon-button" aria-label="Undo" onClick={() => {
              const previous = history.at(-1);
              if (previous) setPrompt(previous);
            }}>{icons.undo}</button>
            <button
              className={`publish-button ${published ? "published" : ""}`}
              onClick={() => setPublished(true)}
            >
              {published ? "Published" : "Publish"}
            </button>
          </div>
        </header>

        <div className="builder">
          <aside className="controls">
            <div className="prompt-heading">
              <span>{icons.sparkles}</span>
              <h1>Describe your website</h1>
            </div>
            <textarea
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              placeholder="Describe the website you want to create..."
            />
            <button
              className="generate-button"
              onClick={generate}
              disabled={isGenerating || !prompt.trim()}
            >
              {isGenerating ? (
                <><span className="spinner" /> Generating...</>
              ) : (
                <>Generate <span>{icons.arrow}</span></>
              )}
            </button>

            <div className="templates-heading">
              <h2>Style</h2>
              <button onClick={() => setSelectedTemplate((selectedTemplate + 1) % templates.length)}>
                Shuffle
              </button>
            </div>
            <div className="template-grid">
              {templates.map((template, index) => (
                <button
                  key={template.name}
                  className={`template-card ${selectedTemplate === index ? "selected" : ""}`}
                  onClick={() => setSelectedTemplate(index)}
                >
                  <span className={`template-preview template-${index}`} style={{ "--accent": template.accent } as CSSProperties}>
                    <i />
                    <b />
                    <em />
                  </span>
                  <span className="template-meta">
                    <strong>{template.name}</strong>
                    <small>{template.label}</small>
                  </span>
                </button>
              ))}
            </div>
          </aside>

          <section className="canvas-area">
            <div className="canvas-toolbar">
              <div className="device-switcher">
                {(["desktop", "tablet", "mobile"] as Device[]).map((item) => (
                  <button
                    key={item}
                    className={device === item ? "active" : ""}
                    onClick={() => setDevice(item)}
                    aria-label={`${item} preview`}
                  >
                    {icons[item]}
                  </button>
                ))}
              </div>
              <span className="zoom">82%</span>
            </div>

            <div className={`preview-frame ${device}`}>
              {isGenerating && (
                <div className="generating-overlay">
                  <span className="large-spinner" />
                  <p>Creating your website</p>
                </div>
              )}
              <div className={`preview-site theme-${selectedTemplate}`}>
                <nav className="preview-nav">
                  <strong>{selected.name}</strong>
                  <div>
                    <a>Shop</a>
                    <a>About</a>
                    <a>Journal</a>
                  </div>
                  <button>Bag (0)</button>
                </nav>
                <section className="preview-hero">
                  <div className="hero-copy">
                    <p>{selectedTemplate === 0 ? "BOTANICAL FORMULAS" : selectedTemplate === 1 ? "INDEPENDENT CREATIVE STUDIO" : "FUTURE-READY SOFTWARE"}</p>
                    <h2>{selectedTemplate === 0 ? "Care for skin, naturally." : selectedTemplate === 1 ? "Ideas made visible." : "Build what comes next."}</h2>
                    <button>
                      {selectedTemplate === 0 ? "Explore collection" : "Discover our work"}
                      <span>{icons.arrow}</span>
                    </button>
                  </div>
                  <div className="hero-art" aria-label="Website preview artwork">
                    <div className="art-shape one" />
                    <div className="art-shape two" />
                    {selectedTemplate === 0 && (
                      <div className="bottle">
                        <i />
                        <span>SAGE<br /><small>daily serum</small></span>
                      </div>
                    )}
                  </div>
                </section>
                <section className="preview-products">
                  <div>
                    <span>01</span>
                    <strong>Thoughtfully made</strong>
                  </div>
                  <div>
                    <span>02</span>
                    <strong>Consciously sourced</strong>
                  </div>
                  <div>
                    <span>03</span>
                    <strong>Designed to last</strong>
                  </div>
                </section>
              </div>
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}
