const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#primary-navigation");

if (menuToggle && navigation) {
  menuToggle.addEventListener("click", () => {
    const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isExpanded));
    menuToggle.setAttribute("aria-label", isExpanded ? "Open menu" : "Close menu");
    navigation.classList.toggle("is-open", !isExpanded);
  });

  navigation.addEventListener("click", (event) => {
    if (event.target instanceof HTMLAnchorElement) {
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open menu");
      navigation.classList.remove("is-open");
    }
  });
}

const year = document.querySelector("#year");
if (year) year.textContent = String(new Date().getFullYear());

function setContentText(selector, value) {
  const element = document.querySelector(selector);
  if (element && typeof value === "string") element.textContent = value;
}

function setTags(container, tags) {
  if (!container || !Array.isArray(tags)) return;
  container.replaceChildren(...tags
    .filter((tag) => typeof tag === "string")
    .map((tag) => {
      const element = document.createElement("span");
      element.textContent = tag;
      return element;
    }));
}

function applyPortfolioContent(content) {
  const { profile, about, expertise, projects, contact } = content;
  if (!profile || !about || !expertise || !projects || !contact) {
    throw new Error("Portfolio content is missing a required section.");
  }

  document.title = `${profile.name} — Full-stack developer`;
  const description = document.querySelector('meta[name="description"]');
  if (description && typeof profile.page_description === "string") {
    description.content = profile.page_description;
  }
  setContentText('[data-content="profile.name"]', profile.name);
  setContentText('[data-content="profile.role_label"]', profile.role_label);
  setContentText('[data-content="profile.availability"]', profile.availability);
  setContentText('[data-content="profile.hero_title_start"]', profile.hero_title_start);
  setContentText('[data-content="profile.hero_title_middle"]', profile.hero_title_middle);
  setContentText('[data-content="profile.hero_title_highlight"]', profile.hero_title_highlight);
  setContentText('[data-content="profile.hero_intro"]', profile.hero_intro);
  setContentText('[data-content="profile.primary_action"]', profile.primary_action);
  setContentText('[data-content="profile.hero_footnote"]', profile.hero_footnote);
  if (Array.isArray(profile.pillars)) {
    profile.pillars.slice(0, 3).forEach((value, index) => {
      setContentText(`[data-content="profile.pillars.${index}"]`, value);
    });
  }

  setContentText('[data-content="about.title_start"]', about.title_start);
  setContentText('[data-content="about.title_middle"]', about.title_middle);
  setContentText('[data-content="about.title_highlight"]', about.title_highlight);
  setContentText('[data-content="about.lead"]', about.lead);
  if (Array.isArray(about.paragraphs)) {
    about.paragraphs.slice(0, 2).forEach((value, index) => {
      setContentText(`[data-about-paragraph="${index}"]`, value);
    });
  }

  setContentText('[data-content="expertise.title_start"]', expertise.title_start);
  setContentText('[data-content="expertise.title_highlight"]', expertise.title_highlight);
  setContentText('[data-content="expertise.description"]', expertise.description);
  document.querySelectorAll("[data-service-index]").forEach((card, index) => {
    const service = expertise.services && expertise.services[index];
    if (!service) {
      card.hidden = true;
      return;
    }
    card.hidden = false;
    const icon = card.querySelector(".line-icon");
    const title = card.querySelector("h3");
    const description = card.querySelector("p");
    if (icon) icon.textContent = service.icon;
    if (title) title.textContent = service.title;
    if (description) description.textContent = service.description;
    setTags(card.querySelector(".tag-list"), service.tags);
  });

  setContentText('[data-content="projects.title_start"]', projects.title_start);
  setContentText('[data-content="projects.title_highlight"]', projects.title_highlight);
  setContentText('[data-content="projects.subtitle"]', projects.subtitle);
  document.querySelectorAll("[data-project-index]").forEach((card, index) => {
    const project = projects.samples && projects.samples[index];
    if (!project) {
      card.hidden = true;
      return;
    }
    card.hidden = false;
    const title = card.querySelector(".project-info h3");
    const description = card.querySelector(".project-info p");
    const category = card.querySelector(".art-caption");
    if (title) title.textContent = project.title;
    if (description) description.textContent = project.description;
    if (category) category.textContent = project.category;
    setTags(card.querySelector(".project-tags"), project.tags);
  });

  setContentText('[data-content="contact.description"]', contact.description);
  setContentText('[data-content="contact.button"]', contact.button);
  setContentText('[data-content="contact.footer_line"]', contact.footer_line);
  const contactLink = document.querySelector(".contact-button");
  if (contactLink && typeof contact.email === "string") {
    contactLink.href = `mailto:${contact.email}?subject=Let's%20talk%20about%20a%20project`;
  }
}

async function loadPortfolioContent() {
  if (window.location.protocol === "file:") return;

  let fallbackContent;
  try {
    const response = await fetch("./content/portfolio.json", { cache: "no-cache" });
    if (!response.ok) throw new Error(`Portfolio fallback request failed (${response.status}).`);
    fallbackContent = await response.json();
  } catch (error) {
    console.error("Could not load the bundled portfolio content.", error);
    return;
  }

  try {
    const config = window.PORTFOLIO_SUPABASE_CONFIG;
    if (!window.supabase || !config) throw new Error("Supabase client configuration is unavailable.");
    const client = window.supabase.createClient(config.url, config.publishableKey);
    const { data, error } = await client
      .from("portfolio_content")
      .select("content")
      .eq("id", 1)
      .single();
    if (error) throw error;
    if (!data || !data.content) throw new Error("The portfolio content row is missing from Supabase.");
    applyPortfolioContent(data.content);
  } catch (error) {
    console.error("Could not load live portfolio data; showing the bundled content instead.", error);
    applyPortfolioContent(fallbackContent);
  }
}

void loadPortfolioContent();
