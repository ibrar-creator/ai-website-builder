type WebsiteStyle = {
  id: string;
  name: string;
  accent: string;
  description: string;
  eyebrow: string;
  title: string;
  ctaLabel: string;
  navItems: string[];
  benefits: string[];
};

export type GeneratedWebsite = WebsiteStyle & {
  description: string;
  prompt: string;
  generatedBy: "gemini" | "local";
  generationWarning?: string;
};

const getSubject = (prompt: string) => {
  const cleaned = prompt.trim().replace(/[.!?]+$/, "");
  const match = cleaned.match(
    /(?:website|web\s?page|landing\s?page|site|homepage)\s+(?:for|about)\s+(.+)$/i,
  );
  const subject = (match?.[1] || cleaned)
    .replace(/^(?:please\s+)?(?:create|build|design|make|generate)\s+/i, "")
    .replace(/^(?:a|an|the)\s+(?:website|web\s?page|landing\s?page|site|homepage)\s+/i, "")
    .replace(/^(?:my|our)\s+/i, "")
    .trim();

  return subject || "your next big idea";
};

const makeTitle = (subject: string) => {
  const titleSubject = subject.length > 72
    ? `${subject.slice(0, 69).trimEnd()}...`
    : subject;
  return `Made for ${titleSubject}.`;
};

export const createLocalWebsite = (
  prompt: string,
  styles: WebsiteStyle[],
): GeneratedWebsite => {
  const normalizedPrompt = prompt.toLowerCase();
  const selectedStyle =
    styles.find((style) => {
      if (style.id === "studio") {
        return /agency|portfolio|creative|design|studio|photography|artist/.test(normalizedPrompt);
      }
      if (style.id === "launch") {
        return /startup|saas|app|tech|launch|software|platform|digital/.test(normalizedPrompt);
      }
      return /wellness|skin|beauty|organic|natural|sustainable|food|health/.test(normalizedPrompt);
    }) || styles[0];
  const subject = getSubject(prompt);

  return {
    ...selectedStyle,
    title: makeTitle(subject),
    description: `A polished, modern website designed for ${subject}.`,
    prompt: prompt.trim(),
    generatedBy: "local",
  };
};
