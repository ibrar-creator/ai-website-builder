
"use client";

import { useState, type CSSProperties } from "react";
import { createLocalWebsite, type GeneratedWebsite } from "../lib/local-generator";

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
  {
    id: "sage",
    name: "Sage",
    label: "Wellness",
    accent: "#98c78a",
    description: "Thoughtful essentials made with ingredients from nature.",
    eyebrow: "BOTANICAL FORMULAS",
    title: "Care for skin, naturally.",
    ctaLabel: "Explore collection",
    navItems: ["Shop", "About", "Journal"],
    benefits: ["Thoughtfully made", "Consciously sourced", "Designed to last"],
  },
  {
    id: "studio",
    name: "Studio",
    label: "Creative",
    accent: "#ec9bdb",
    description: "An independent studio bringing brave ideas to life.",
    eyebrow: "INDEPENDENT CREATIVE STUDIO",
    title: "Ideas made visible.",
    ctaLabel: "Discover our work",
    navItems: ["Work", "About", "Contact"],
    benefits: ["Made with intention", "Built around people", "Always evolving"],
  },
  {
    id: "launch",
    name: "Launch",
    label: "Technology",
    accent: "#62b7dd",
    description: "A simpler way for ambitious teams to move forward.",
    eyebrow: "FUTURE-READY SOFTWARE",
    title: "Build what comes next.",
    ctaLabel: "Explore the platform",
    navItems: ["Product", "Solutions", "Company"],
    benefits: ["Simple by design", "Ready to scale", "Made for teams"],
  },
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
  const [generatedSite, setGeneratedSite] = useState<GeneratedWebsite | null>(null);
  const [generationError, setGenerationError] = useState("");
  const [generationNotice, setGenerationNotice] = useState("");

  const selected = templates[selectedTemplate];
  const preview = generatedSite?.id === selected.id
    ? generatedSite
    : selected;

  const generate = async () => {
    if (!prompt.trim()) return;
    setHistory((items) => [...items, prompt]);
    setIsGenerating(true);
    setPublished(false);
    setGenerationError("");
    setGenerationNotice("");

    try {
      let response: Response;
      try {
        response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/generate`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ prompt }),
          },
        );
      } catch (error) {
        if (!(error instanceof TypeError)) throw error;
        const localWebsite = createLocalWebsite(prompt, templates);
        setGeneratedSite(localWebsite);
        setSelectedTemplate(Math.max(0, templates.findIndex((item) => item.id === localWebsite.id)));
        setGenerationNotice("API is offline. Showing a local preview; start the backend to enable Gemini generation.");
        return;
      }

      const result = (await response.json()) as {
        success?: boolean;
        message?: string;
        data?: GeneratedWebsite;
      };
      if (!response.ok || !result.data) {
        throw new Error(result.message || "Website generation failed.");
      }

      setGeneratedSite(result.data);
      setSelectedTemplate(Math.max(0, templates.findIndex((item) => item.id === result.data?.id)));
      if (result.data.generatedBy === "local") {
        setGenerationNotice(
          result.data.generationWarning ||
          "Preview generated locally. Add a Gemini API key to enable AI-generated content.",
        );
      }
    } catch (error) {
      setGenerationError(
        error instanceof Error
          ? error.message
          : "Could not connect to the website builder API.",
      );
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
          setGeneratedSite(null);
          setGenerationError("");
          setGenerationNotice("");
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
            {generationError && <p className="generation-error" role="alert">{generationError}</p>}
            {generationNotice && <p className="generation-notice" role="status">{generationNotice}</p>}

            <div className="templates-heading">
              <h2>Style</h2>
              <button onClick={() => {
                setSelectedTemplate((selectedTemplate + 1) % templates.length);
                setGeneratedSite(null);
              }}>
                Shuffle
              </button>
            </div>
            <div className="template-grid">
              {templates.map((template, index) => (
                <button
                  key={template.name}
                  className={`template-card ${selectedTemplate === index ? "selected" : ""}`}
                  onClick={() => {
                    setSelectedTemplate(index);
                    setGeneratedSite(null);
                  }}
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
                  <strong>{preview.name}</strong>
                  <div>
                    {preview.navItems.map((item, index) => (
                      <a href={`#preview-section-${index}`} key={item}>{item}</a>
                    ))}
                  </div>
                  <a className="nav-cta" href="#preview-section-0">{preview.ctaLabel}</a>
                </nav>
                <section className="preview-hero">
                  <div className="hero-copy">
                    <p>{preview.eyebrow}</p>
                    <h2>{preview.title}</h2>
                    <p className="hero-description">{preview.description}</p>
                    <a className="hero-cta" href="#preview-section-0">
                      {preview.ctaLabel}
                      <span>{icons.arrow}</span>
                    </a>
                  </div>
                  <div className="hero-art" aria-label="Website preview artwork">
                    <div className="art-shape one" style={{ backgroundColor: preview.accent }} />
                    <div className="art-shape two" />
                    {selectedTemplate === 0 && (
                      <div className="bottle">
                        <i />
                        <span>{preview.name.toUpperCase()}<br /><small>daily essentials</small></span>
                      </div>
                    )}
                  </div>
                </section>
                <section className="preview-products">
                  <div>
                    <span>01</span>
                    <strong>{preview.benefits[0]}</strong>
                  </div>
                  <div>
                    <span>02</span>
                    <strong>{preview.benefits[1]}</strong>
                  </div>
                  <div>
                    <span>03</span>
                    <strong>{preview.benefits[2]}</strong>
                  </div>
                </section>
                <div className="preview-sections">
                  {preview.navItems.map((item, index) => (
                    <section
                      className="preview-content-section"
                      id={`preview-section-${index}`}
                      key={item}
                    >
                      <p>DISCOVER {preview.name.toUpperCase()}</p>
                      <h2>{item}</h2>
                      <p>{preview.description}</p>
                      <strong>{preview.benefits[index]}</strong>
                    </section>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}
