const config = window.PORTFOLIO_SUPABASE_CONFIG;
const loginPanel = document.querySelector("#login-panel");
const editorPanel = document.querySelector("#editor-panel");
const statusMessage = document.querySelector("#admin-status");
const sendLinkButton = document.querySelector("#send-link");
const signOutLoginButton = document.querySelector("#sign-out-login");
const signOutButton = document.querySelector("#sign-out");
const portfolioForm = document.querySelector("#portfolio-form");
const editorFields = document.querySelector("#editor-fields");
let supabaseClient;
let currentContent;

function showStatus(message, state) {
  statusMessage.textContent = message;
  statusMessage.dataset.state = state || "info";
}

function addField(container, labelText, path, value, options) {
  const field = document.createElement("div");
  field.className = "editor-field";
  const label = document.createElement("label");
  const id = `field-${path.replace(/\./g, "-")}`;
  label.htmlFor = id;
  label.textContent = labelText;

  const control = options && options.multiline
    ? document.createElement("textarea")
    : document.createElement("input");
  control.id = id;
  control.name = path;
  control.required = true;
  control.dataset.path = path;
  control.dataset.valueType = options && options.valueType || "string";
  control.value = control.dataset.valueType === "string-list"
    ? value.join(", ")
    : value;
  if (options && options.email) control.type = "email";

  field.append(label, control);
  if (options && options.hint) {
    const hint = document.createElement("span");
    hint.className = "field-hint";
    hint.textContent = options.hint;
    field.append(hint);
  }
  container.append(field);
}

function addGroup(container, title, subgroup) {
  const group = document.createElement("fieldset");
  group.className = subgroup ? "editor-subgroup" : "editor-group";
  const legend = document.createElement("legend");
  legend.textContent = title;
  group.append(legend);
  container.append(group);
  return group;
}

function addStringFields(parent, title, path, value, fields) {
  const section = addGroup(parent, title, true);
  fields.forEach((field) => {
    const fieldPath = `${path}.${field.key}`;
    addField(section, field.label, fieldPath, value[field.key], field.options);
  });
}

function renderEditor(content) {
  editorFields.replaceChildren();

  const profile = addGroup(editorFields, "Profile and introduction", false);
  [
    { key: "name", label: "Name" },
    { key: "role_label", label: "Role label" },
    { key: "availability", label: "Availability" },
    { key: "page_description", label: "Search description", options: { multiline: true } },
    { key: "hero_title_start", label: "Hero title line 1" },
    { key: "hero_title_middle", label: "Hero title line 2" },
    { key: "hero_title_highlight", label: "Hero title highlight" },
    { key: "hero_intro", label: "Introduction", options: { multiline: true } },
    { key: "primary_action", label: "Main button label" },
    { key: "hero_footnote", label: "Hero footnote" }
  ].forEach((field) => addField(profile, field.label, `profile.${field.key}`, content.profile[field.key], field.options));
  content.profile.pillars.forEach((value, index) => {
    addField(profile, `Short value ${index + 1}`, `profile.pillars.${index}`, value);
  });

  const about = addGroup(editorFields, "About", false);
  [
    { key: "title_start", label: "Heading line 1" },
    { key: "title_middle", label: "Heading line 2" },
    { key: "title_highlight", label: "Heading highlight" },
    { key: "lead", label: "Lead sentence", options: { multiline: true } }
  ].forEach((field) => addField(about, field.label, `about.${field.key}`, content.about[field.key], field.options));
  content.about.paragraphs.forEach((value, index) => {
    addField(about, `About paragraph ${index + 1}`, `about.paragraphs.${index}`, value, { multiline: true });
  });

  const expertise = addGroup(editorFields, "Expertise", false);
  addField(expertise, "Heading line 1", "expertise.title_start", content.expertise.title_start);
  addField(expertise, "Heading highlight", "expertise.title_highlight", content.expertise.title_highlight);
  addField(expertise, "Section description", "expertise.description", content.expertise.description, { multiline: true });
  content.expertise.services.forEach((service, index) => {
    addStringFields(expertise, `Expertise card ${index + 1}`, `expertise.services.${index}`, service, [
      { key: "icon", label: "Icon" },
      { key: "title", label: "Title" },
      { key: "description", label: "Description", options: { multiline: true } },
      { key: "tags", label: "Tags (comma-separated)", options: { valueType: "string-list", hint: "Separate each tag with a comma." } }
    ]);
  });

  const projects = addGroup(editorFields, "Project concepts", false);
  addField(projects, "Heading start", "projects.title_start", content.projects.title_start);
  addField(projects, "Heading highlight", "projects.title_highlight", content.projects.title_highlight);
  addField(projects, "Section description", "projects.subtitle", content.projects.subtitle, { multiline: true });
  content.projects.samples.forEach((project, index) => {
    addStringFields(projects, `Project card ${index + 1}`, `projects.samples.${index}`, project, [
      { key: "title", label: "Title" },
      { key: "description", label: "Description", options: { multiline: true } },
      { key: "category", label: "Artwork label" },
      { key: "tags", label: "Tags (comma-separated)", options: { valueType: "string-list", hint: "Separate each tag with a comma." } }
    ]);
  });

  const contact = addGroup(editorFields, "Contact", false);
  addField(contact, "Contact email", "contact.email", content.contact.email, { email: true });
  addField(contact, "Contact message", "contact.description", content.contact.description, { multiline: true });
  addField(contact, "Button label", "contact.button", content.contact.button);
  addField(contact, "Footer message", "contact.footer_line", content.contact.footer_line);
}

function setPath(target, path, value) {
  const parts = path.split(".");
  const finalKey = parts.pop();
  const parent = parts.reduce((current, key) => current[key], target);
  parent[finalKey] = value;
}

function readFormContent() {
  const updated = JSON.parse(JSON.stringify(currentContent));
  editorFields.querySelectorAll("[data-path]").forEach((control) => {
    const value = control.dataset.valueType === "string-list"
      ? control.value.split(",").map((item) => item.trim()).filter(Boolean)
      : control.value.trim();
    setPath(updated, control.dataset.path, value);
  });
  return updated;
}

async function loadPortfolioContent() {
  const { data, error } = await supabaseClient
    .from("portfolio_content")
    .select("content")
    .eq("id", 1)
    .single();
  if (error) throw error;
  if (!data || !data.content) throw new Error("Portfolio content is missing. Run the Supabase database setup SQL first.");
  currentContent = data.content;
  renderEditor(currentContent);
}

async function updateSession(session) {
  if (!session) {
    loginPanel.hidden = false;
    editorPanel.hidden = true;
    signOutLoginButton.hidden = true;
    return;
  }

  if (!session.user.email || session.user.email.toLowerCase() !== config.adminEmail.toLowerCase()) {
    loginPanel.hidden = false;
    editorPanel.hidden = true;
    signOutLoginButton.hidden = false;
    showStatus(`This account is not authorized. Sign out and use ${config.adminEmail}.`, "error");
    return;
  }

  loginPanel.hidden = true;
  editorPanel.hidden = false;
  signOutLoginButton.hidden = true;
  document.querySelector("#signed-in-email").textContent = `Signed in as ${session.user.email}`;
  showStatus("Loading saved portfolio content…");
  await loadPortfolioContent();
  showStatus("Portfolio content loaded.");
}

function reportError(error) {
  console.error(error);
  showStatus(error.message || "Something went wrong. Check the Supabase setup and try again.", "error");
}

async function initializeAdmin() {
  if (!window.supabase || !config || !config.url || !config.publishableKey || !config.adminEmail) {
    throw new Error("Supabase configuration is missing. Check supabase-config.js.");
  }
  supabaseClient = window.supabase.createClient(config.url, config.publishableKey);
  document.querySelector("#admin-email").textContent = config.adminEmail;
  sendLinkButton.disabled = false;

  supabaseClient.auth.onAuthStateChange((_event, session) => {
    window.setTimeout(() => {
      updateSession(session).catch(reportError);
    }, 0);
  });
  const { data, error } = await supabaseClient.auth.getSession();
  if (error) throw error;
  await updateSession(data.session);
}

sendLinkButton.addEventListener("click", async () => {
  sendLinkButton.disabled = true;
  showStatus("Sending your one-time sign-in link…");
  try {
    const { error } = await supabaseClient.auth.signInWithOtp({
      email: config.adminEmail,
      options: {
        shouldCreateUser: false,
        emailRedirectTo: new URL("./", window.location.href).href
      }
    });
    if (error) throw error;
    showStatus(`Sign-in link sent to ${config.adminEmail}. Check your inbox.`);
  } catch (error) {
    reportError(error);
  } finally {
    sendLinkButton.disabled = false;
  }
});

async function signOut() {
  const { error } = await supabaseClient.auth.signOut();
  if (error) reportError(error);
  else showStatus("You have signed out.");
}

signOutLoginButton.addEventListener("click", () => {
  signOut().catch(reportError);
});
signOutButton.addEventListener("click", () => {
  signOut().catch(reportError);
});

portfolioForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!portfolioForm.reportValidity()) return;

  const saveButton = document.querySelector("#save-content");
  saveButton.disabled = true;
  showStatus("Saving your portfolio…");
  try {
    const updatedContent = readFormContent();
    const { error } = await supabaseClient
      .from("portfolio_content")
      .update({ content: updatedContent })
      .eq("id", 1)
      .select("id")
      .single();
    if (error) throw error;
    currentContent = updatedContent;
    showStatus("Saved successfully. Reload the public site to see your updates.", "success");
  } catch (error) {
    reportError(error);
  } finally {
    saveButton.disabled = false;
  }
});

initializeAdmin().catch(reportError);
