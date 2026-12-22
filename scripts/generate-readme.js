/**
 * Generate the CsWithAk profile README from the live portfolio CMS API.
 * Node.js 20+, no third-party npm dependencies.
 */
const API_URL = process.env.PORTFOLIO_API_URL ||
  "https://cswithak.onrender.com/api/public/github-profile";
const fs = await import("node:fs/promises");

const clean = (v) => Array.isArray(v) ? v.map(clean).filter(Boolean).join("\n\n")
  : typeof v === "string" ? v.trim() : "";
const safeUrl = (v) => {
  try { const u = new URL(String(v || "").trim()); return ["https:", "http:"].includes(u.protocol) ? u.href : ""; }
  catch { return ""; }
};
const plain = (v, max = 280) => {
  const s = clean(v).replace(/```[\s\S]*?```/g, " ").replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[*_>#]/g, "")
    .replace(/^\s*[-•]\s*/gm, "").replace(/\s+/g, " ").trim();
  return s.length > max ? `${s.slice(0, max - 1).trimEnd()}…` : s;
};
const link = (label, url) => safeUrl(url) ? `[${label}](${safeUrl(url)})` : "";
const ordered = (arr = []) => [...arr].sort((a,b) => (a.order ?? 999) - (b.order ?? 999));
const block = (start, end, body) => `<!-- ${start} -->\n${body.trim()}\n<!-- ${end} -->`;

function buildProjects(items) {
  const featured = ordered(items).filter(p => p.featured === true).slice(0, 5);
  if (!featured.length) return "_Featured projects will appear here when marked as featured in the portfolio CMS._";
  return featured.map(p => {
    const repo = link("Repository", p.githubUrl);
    const demo = link("Live Demo", p.liveUrl);
    const actions = [repo, demo].filter(Boolean).join(" · ");
    const tech = (p.technologies || []).slice(0, 8).map(x => `\`${x}\``).join(" ");
    return [
      `### ${link(plain(p.title, 90), p.liveUrl) || plain(p.title, 90)}`,
      plain(p.description, 330),
      tech,
      actions
    ].filter(Boolean).join("\n\n");
  }).join("\n\n");
}

function buildSection(title, body) {
  return `## ${title}\n\n${body.trim()}\n`;
}

async function main() {
  console.log(`Fetching portfolio data from ${API_URL}`);
  const response = await fetch(API_URL, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw new Error(`API failed: HTTP ${response.status}`);
  const result = await response.json();
  if (result.success !== true || !result.data) throw new Error("Unexpected API response; expected success:true and data.");
  const d = result.data;
  const old = await fs.readFile("README.md", "utf8");

  const projectRegion = block("PROJECTS:START", "PROJECTS:END", buildProjects(d.projects || []));
  const replaced = old.replace(/<!-- PROJECTS:START -->[\s\S]*?<!-- PROJECTS:END -->/, projectRegion);
  if (replaced === old && !old.includes("<!-- PROJECTS:START -->")) {
    throw new Error("README project markers not found; refusing to overwrite an unexpected README.");
  }

  const p = d.profile || {};
  const about = d.about || {};

  // Keep the banner portrait synchronized with the current CMS profile image.
  const portraitUrl = safeUrl(p.image) || "https://uploads.onecompiler.io/437pmbpya/1784997619776/Amit_Img%5B1%5D.jpg";

  // Download the CMS portrait into the repository. GitHub README rendering is
  // unreliable with remote images embedded inside SVG files.
  await fs.mkdir("assets", { recursive: true });
  const portraitResponse = await fetch(portraitUrl, { signal: AbortSignal.timeout(30000) });
  if (!portraitResponse.ok) {
    throw new Error(`Could not download profile image: HTTP ${portraitResponse.status}`);
  }
  const portraitBytes = Buffer.from(await portraitResponse.arrayBuffer());
  if (!portraitBytes.length) throw new Error("Downloaded profile image is empty.");
  await fs.writeFile("assets/profile-photo.jpg", portraitBytes);
  console.log(`Downloaded profile image (${portraitBytes.length} bytes).`);

  const escapeXml = (value) => String(value).replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;"
  }[ch]));
  const portraitMarkup = portraitUrl
    ? `<image href="${escapeXml(portraitUrl)}" x="925" y="48" width="190" height="190" preserveAspectRatio="xMidYMid slice" clip-path="url(#portraitClip)"/>`
    : `<circle cx="1020" cy="143" r="88" fill="#1E293B"/>`;
  const bannerSvg = `<svg width="1200" height="300" viewBox="0 0 1200 300" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1200" y2="300"><stop stop-color="#0B1020"/><stop offset="1" stop-color="#151B35"/></linearGradient>
    <linearGradient id="accent" x1="130" y1="60" x2="1100" y2="250"><stop stop-color="#60A5FA"/><stop offset="1" stop-color="#A78BFA"/></linearGradient>
    <clipPath id="portraitClip"><circle cx="1020" cy="143" r="88"/></clipPath>
  </defs>
  <rect width="1200" height="300" rx="24" fill="url(#bg)"/>
  <circle cx="1040" cy="50" r="180" fill="#6366F1" fill-opacity=".10"/>
  <circle cx="1100" cy="270" r="220" fill="#38BDF8" fill-opacity=".08"/>
  <path d="M0 240C220 170 330 310 570 220C790 138 910 175 1200 75" stroke="url(#accent)" stroke-opacity=".30" stroke-width="2"/>
  <path d="M0 265C220 195 330 335 570 245C790 163 910 200 1200 100" stroke="url(#accent)" stroke-opacity=".15" stroke-width="2"/>
  <text x="78" y="100" fill="#94A3B8" font-family="Inter,Arial,sans-serif" font-size="18" letter-spacing="5">CSWITHAK / DEVELOPER PROFILE</text>
  <text x="74" y="166" fill="#F8FAFC" font-family="Inter,Arial,sans-serif" font-size="58" font-weight="700">Amit Kumar</text>
  <text x="78" y="207" fill="#CBD5E1" font-family="Inter,Arial,sans-serif" font-size="21">Full-Stack Developer · CSE Student · Builder</text>
  <rect x="78" y="229" width="220" height="3" rx="1.5" fill="url(#accent)"/>
  <text x="78" y="263" fill="#94A3B8" font-family="Inter,Arial,sans-serif" font-size="16">Consistency beats intensity.</text>
  <circle cx="1020" cy="143" r="96" stroke="url(#accent)" stroke-width="5" fill="#0F172A"/>
  ${portraitMarkup}
  <circle cx="1020" cy="143" r="92" stroke="#E2E8F0" stroke-opacity=".65" stroke-width="1.5"/>
</svg>`;
  await fs.writeFile("assets/profile-banner.svg", bannerSvg, "utf8");
  const bio = clean(about.biography) || "Computer Science & Engineering student building practical software products.";
  const interests = (about.interests || []).filter(Boolean);
  const aboutBody = [
    bio,
    "",
    `- 🚀 Founder & Developer of **[${clean(p.companyLabel) || "StackAmit"}](${safeUrl(p.companyUrl) || "https://stackamit.netlify.app/"})**`,
    `- 📍 ${clean(p.location) || "Jaipur, Rajasthan, India"}`,
    interests.length ? `- 💡 **Interests:** ${interests.join(" · ")}` : ""
  ].filter(Boolean).join("\n");
  const aboutSection = buildSection("👨‍💻 About Me", aboutBody);

  const groups = new Map();
  for (const s of ordered(d.skills || [])) {
    const category = clean(s.category) || "Other";
    if (!groups.has(category)) groups.set(category, []);
    groups.get(category).push(clean(s.name));
  }
  const skillsSection = buildSection("🧰 Technical Skills",
    [...groups].map(([k, v]) => `- **${k}:** ${v.filter(Boolean).join(" · ")}`).join("\n"));

  const exp = ordered(d.experience || []).map(x =>
    `**${clean(x.position)} — ${clean(x.organization)}**  \n${[clean(x.dateDisplay), clean(x.location)].filter(Boolean).join(" · ")}  \n${plain(x.description, 260)}`
  ).join("\n\n");
  const expSection = exp ? buildSection("💼 Experience", exp) : "";

  const edu = ordered(d.education || []).map(x =>
    `**${clean(x.title)}**  \n${clean(x.institution)} · ${[clean(x.dateDisplay), clean(x.location)].filter(Boolean).join(" · ")}`
  ).join("\n\n");
  const eduSection = edu ? buildSection("🎓 Education", edu) : "";

  const pubs = ordered(d.publications || []).map(x => {
    const urls = [link("DOI", x.doi), link("ResearchGate", x.researchGateUrl), link("PDF", x.pdfUrl)].filter(Boolean).join(" · ");
    return `- **${clean(x.title)}**  \n  ${[clean(x.publication), clean(x.yearDisplay)].filter(Boolean).join(" · ")}${urls ? `  \n  ${urls}` : ""}`;
  }).join("\n");
  const pubsSection = pubs ? buildSection("📄 Research & Publications", pubs) : "";

  const certs = ordered(d.certifications || []).slice(0, 7).map(x => {
    const url = x.verificationUrl || x.certificateUrl;
    const title = link(clean(x.title), url) || clean(x.title);
    return `- **${title}** — ${[clean(x.issuer), clean(x.dateDisplay)].filter(Boolean).join(" · ")}`;
  }).join("\n");
  const certSection = certs ? buildSection("🏅 Certifications", certs) : "";

  let output = replaced;
  const replaceSection = (heading, content) => {
    const pattern = new RegExp(`## ${heading}\\n[\\s\\S]*?(?=\\n## |\\n---|$)`);
    if (content) output = output.replace(pattern, content.trim());
    else output = output.replace(pattern, "").replace(/\n{3,}/g, "\n\n");
  };
  replaceSection("👨‍💻 About Me", aboutSection);
  replaceSection("🧰 Technical Skills", skillsSection);
  replaceSection("💼 Experience", expSection);
  replaceSection("🎓 Education", eduSection);
  replaceSection("📄 Research & Publications", pubsSection);
  replaceSection("🏅 Certifications", certSection);

  await fs.writeFile("README.md", output.replace(/\n{3,}/g, "\n\n").trim() + "\n", "utf8");
  console.log("README.md synced successfully.");
}
main().catch(err => { console.error(err); process.exit(1); });
