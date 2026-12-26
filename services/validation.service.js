// ─── Shared validation — admin forms aur Mongoose schemas ek hi rules follow karte hain ───

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isBlank(value) {
  return typeof value !== "string" || !value.trim();
}

/** Pehla error string, sab theek ho to null. */
export function firstError(errors) {
  return errors.find(Boolean) || null;
}

export function requireString(value, label) {
  if (isBlank(value)) return `${label} is required`;
  return null;
}

export function requireArray(value, label, { min = 0 } = {}) {
  if (!Array.isArray(value)) return `${label} must be a list`;
  if (value.length < min) return `${label} needs at least ${min} entry`;
  return null;
}

export function requireEmail(value, label = "Email") {
  if (isBlank(value)) return `${label} is required`;
  if (!EMAIL_RE.test(value.trim())) return `${label} is not valid`;
  return null;
}

/** Required fields for a project card (screenshot/image optional — legacy projects have none). */
export function validateProject(body, { partial = false } = {}) {
  const errors = [];
  if (!partial || body.title !== undefined) errors.push(requireString(body.title, "Project title"));
  if (!partial || body.description !== undefined) errors.push(requireString(body.description, "Project description"));
  for (const key of ["links", "tags", "images"]) {
    if (body[key] !== undefined) errors.push(requireArray(body[key], `Project ${key}`));
  }
  if (Array.isArray(body.tags) && body.tags.some((t) => !t || isBlank(t.label))) {
    errors.push("Every project tag needs a label");
  }
  if (Array.isArray(body.links)) {
    if (body.links.some((l) => !l || isBlank(l.label) || isBlank(l.href))) {
      errors.push("Every project link needs a label and URL");
    } else {
      const seen = new Set();
      for (const l of body.links) {
        const key = String(l.href).trim().replace(/\/+$/, "").toLowerCase();
        if (seen.has(key)) {
          errors.push("Each project link must point to a unique URL");
          break;
        }
        seen.add(key);
      }
    }
  }
  if (Array.isArray(body.images) && body.images.some((img) => !img || isBlank(img.url))) {
    errors.push("Every project image needs a valid URL");
  }
  return firstError(errors);
}

/** Skill category — ek category bina kisi skill ke incomplete hai. */
export function validateSkill(body, { partial = false } = {}) {
  const errors = [];
  if (!partial || body.title !== undefined) errors.push(requireString(body.title, "Category title"));
  if (body.tags !== undefined) {
    errors.push(requireArray(body.tags, "Skill tags", { min: 1 }));
    if (Array.isArray(body.tags) && body.tags.some((t) => !t || isBlank(t.label))) {
      errors.push("Every skill needs a label");
    }
  }
  return firstError(errors);
}

/** CV ke core fields — baaki sections optional hain. */
export function validateCv(body) {
  const errors = [];
  if (body.name !== undefined) errors.push(requireString(body.name, "CV name"));
  if (body.role !== undefined) errors.push(requireString(body.role, "CV role"));
  if (body.contact !== undefined) {
    if (!body.contact || typeof body.contact !== "object") errors.push("Contact details are invalid");
    else errors.push(requireEmail(body.contact.email));
  }
  for (const key of ["education", "experience", "projects", "skills", "achievements", "languages", "interests", "activities"]) {
    if (body[key] !== undefined) errors.push(requireArray(body[key], key));
  }
  if (Array.isArray(body.education) && body.education.some((e) => !e || isBlank(e.institute) || isBlank(e.degree))) {
    errors.push("Every education entry needs an institute and degree");
  }
  if (Array.isArray(body.experience) && body.experience.some((e) => !e || isBlank(e.company) || isBlank(e.role))) {
    errors.push("Every experience entry needs a company and role");
  }
  if (Array.isArray(body.projects) && body.projects.some((p) => !p || isBlank(p.name) || isBlank(p.description))) {
    errors.push("Every CV project needs a name and description");
  }
  return firstError(errors);
}

/**
 * Site config sections — jis section ke bina portfolio incomplete ho, uske
 * core fields yahan enforce hote hain.
 */
export function validateSiteSection(key, value) {
  if (key === "seo") {
    return firstError([
      value && requireString(value.title, "SEO title"),
      value && requireString(value.description, "SEO description"),
      value?.robots && !["index,follow", "noindex,nofollow", "index,nofollow", "noindex,follow"].includes(String(value.robots))
        ? "SEO robots value is invalid" : null,
    ]);
  }
  if (key === "navbar") {
    const errors = [value && requireString(value.logoText, "Logo text")];
    if (value && value.links !== undefined) {
      errors.push(requireArray(value.links, "Menu links", { min: 1 }));
      if (Array.isArray(value.links) && value.links.some((l) => !l || isBlank(l.label) || isBlank(l.href))) {
        errors.push("Every menu link needs a label and URL");
      }
    }
    return firstError(errors);
  }
  if (key === "hero") {
    const errors = [value && requireString(value.name, "Hero name")];
    if (value && value.roles !== undefined) errors.push(requireArray(value.roles, "Typed roles", { min: 1 }));
    return firstError(errors);
  }
  if (key === "projectsHead" || key === "skillsHead") {
    return value ? requireString(value.title, "Section title") : null;
  }
  if (key === "about") {
    return value ? requireString(value.heading, "About heading") : null;
  }
  if (key === "contact") {
    if (value?.whatsappNumber !== undefined) {
      const number = typeof value.whatsappNumber === "string" ? value.whatsappNumber.replace(/[()\s.-]/g, "") : "";
      if (!/^(?:03\d{9}|(?:\+|00)?(?:923\d{9}|(?!92)[1-9]\d{7,14}))$/.test(number)) {
        return "Enter a valid WhatsApp number";
      }
    }
    const errors = [value && requireString(value.ctaTitle, "CTA title")];
    if (value && value.items !== undefined) {
      errors.push(requireArray(value.items, "Contact cards", { min: 1 }));
      if (Array.isArray(value.items) && value.items.some((i) => !i || isBlank(i.label) || isBlank(i.value))) {
        errors.push("Every contact card needs a label and value");
      }
    }
    return firstError(errors);
  }
  if (key === "footer") {
    return value ? requireString(value.text, "Copyright text") : null;
  }
  // Theme has sensible defaults for every color — no hard requirement.
  return null;
}
