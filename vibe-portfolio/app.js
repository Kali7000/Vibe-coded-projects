const THEME_KEY = 'vibe-portfolio-theme';

function getStoredTheme() {
  try {
    return localStorage.getItem(THEME_KEY);
  } catch {
    return null;
  }
}

function storeTheme(theme) {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // ignore storage failures
  }
}

function applyTheme(theme) {
  const root = document.documentElement;
  root.setAttribute('data-theme', theme);
  const toggle = document.getElementById('theme-toggle');
  if (!toggle) return;
  const icon = toggle.querySelector('.theme-toggle__icon');
  const label = toggle.querySelector('.theme-toggle__label');
  if (theme === 'light') {
    if (icon) icon.textContent = '☀️';
    if (label) label.textContent = 'Light';
  } else {
    if (icon) icon.textContent = '🌙';
    if (label) label.textContent = 'Dark';
  }
}

function initTheme() {
  const stored = getStoredTheme();
  const prefersDark = window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;
  const initial = stored || (prefersDark ? 'dark' : 'dark');
  applyTheme(initial);
  const toggle = document.getElementById('theme-toggle');
  if (toggle) {
    toggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'dark';
      const next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      storeTheme(next);
    });
  }
}

function initSmoothScroll() {
  document.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    const scrollTargetSelector = target.getAttribute('data-scroll-target');
    if (scrollTargetSelector) {
      const section = document.querySelector(scrollTargetSelector);
      if (section) {
        event.preventDefault();
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    }
    if (target.closest('a[href^="#"]')) {
      const link = target.closest('a[href^="#"]');
      if (!link) return;
      const href = link.getAttribute('href');
      if (!href || href === '#') return;
      const selector = href;
      const section = document.querySelector(selector);
      if (section) {
        event.preventDefault();
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  });
}

function initNavbar() {
  const navbar = document.querySelector('.navbar');
  const toggle = document.querySelector('.navbar__toggle');
  const linksContainer = document.querySelector('.navbar__links');
  if (toggle && navbar && linksContainer) {
    toggle.addEventListener('click', () => {
      const isOpen = navbar.classList.toggle('navbar--open');
      toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
    linksContainer.addEventListener('click', (event) => {
      const target = event.target;
      if (target instanceof HTMLElement && target.tagName.toLowerCase() === 'a') {
        navbar.classList.remove('navbar--open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }
}

function initSectionObserver() {
  const links = Array.from(document.querySelectorAll('.navbar__links a'));
  const sectionIds = links.map((link) => link.getAttribute('data-nav')).filter(Boolean);
  const sections = sectionIds
    .map((id) => document.getElementById(id))
    .filter((el) => el instanceof HTMLElement);
  if (!sections.length) return;
  const observer = new IntersectionObserver(
    (entries) => {
      let visible = null;
      for (const entry of entries) {
        if (entry.isIntersecting) {
          visible = entry.target;
          break;
        }
      }
      if (!visible) return;
      const id = visible.getAttribute('id');
      if (!id) return;
      links.forEach((link) => {
        const navId = link.getAttribute('data-nav');
        if (navId === id) {
          link.classList.add('active');
        } else {
          link.classList.remove('active');
        }
      });
    },
    {
      threshold: 0.4,
    }
  );
  sections.forEach((section) => observer.observe(section));
}

async function fetchGithubRepos(username) {
  const response = await fetch(
    `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=40`
  );
  if (!response.ok) {
    throw new Error(`GitHub API error: ${response.status}`);
  }
  const data = await response.json();
  return Array.isArray(data) ? data : [];
}

function classifyProject(repo) {
  const source = `${repo.name || ''} ${repo.description || ''} ${(repo.topics || []).join(' ')}`.toLowerCase();
  const isAi =
    source.includes('ai') ||
    source.includes('machine learning') ||
    source.includes('ml ') ||
    source.includes('neural') ||
    source.includes('deep learning');
  const isDp =
    source.includes('dynamic programming') ||
    source.includes('dp ') ||
    source.includes('dp-') ||
    source.includes('shortest path') ||
    source.includes('knapsack');
  return { isAi, isDp };
}

function formatDateShort(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function renderProjects(projects, filter) {
  const grid = document.getElementById('projects-grid');
  const status = document.getElementById('projects-status');
  if (!grid || !status) return;
  grid.innerHTML = '';
  let filtered = projects;
  if (filter === 'ai') {
    filtered = projects.filter((p) => p.flags.isAi);
  } else if (filter === 'dp') {
    filtered = projects.filter((p) => p.flags.isDp);
  }
  if (!filtered.length) {
    status.textContent = 'No repositories found for this filter. Try switching filters or a different username.';
    return;
  }
  status.textContent = `Showing ${filtered.length} repositories.`;
  for (const project of filtered) {
    const card = document.createElement('article');
    card.className = 'project-card';
    const header = document.createElement('div');
    header.className = 'project-card__header';
    const title = document.createElement('h3');
    title.className = 'project-card__title';
    title.textContent = project.name;
    const pill = document.createElement('span');
    pill.className = 'project-card__pill';
    pill.textContent = project.language || 'Unknown';
    header.appendChild(title);
    header.appendChild(pill);
    const body = document.createElement('p');
    body.className = 'project-card__body';
    body.textContent =
      project.description ||
      'Repository without a description. Open it on GitHub for details.';
    const meta = document.createElement('div');
    meta.className = 'project-card__meta';
    const updated = document.createElement('span');
    updated.textContent = `Updated ${formatDateShort(project.updatedAt)}`;
    const stats = document.createElement('span');
    stats.textContent = `★ ${project.stars}`;
    meta.appendChild(updated);
    meta.appendChild(stats);
    const footer = document.createElement('div');
    footer.className = 'project-card__footer';
    const link = document.createElement('a');
    link.className = 'project-card__link';
    link.href = project.htmlUrl;
    link.target = '_blank';
    link.rel = 'noreferrer';
    link.textContent = 'View on GitHub';
    const badges = document.createElement('div');
    badges.className = 'project-card__badges';
    if (project.flags.isAi) {
      const badgeAi = document.createElement('span');
      badgeAi.className = 'badge badge--ai';
      badgeAi.textContent = 'AI';
      badges.appendChild(badgeAi);
    }
    if (project.flags.isDp) {
      const badgeDp = document.createElement('span');
      badgeDp.className = 'badge badge--dp';
      badgeDp.textContent = 'DP';
      badges.appendChild(badgeDp);
    }
    footer.appendChild(link);
    footer.appendChild(badges);
    card.appendChild(header);
    card.appendChild(body);
    card.appendChild(meta);
    card.appendChild(footer);
    grid.appendChild(card);
  }
}

function initGithubProjects() {
  const usernameInput = document.getElementById('github-username-input');
  const loadBtn = document.getElementById('load-projects-btn');
  const status = document.getElementById('projects-status');
  const filterButtons = Array.from(
    document.querySelectorAll('.projects-filters .chip--filter')
  );
  if (!usernameInput || !loadBtn || !status) return;
  let currentProjects = [];
  let currentFilter = 'all';
  async function load(username) {
    currentProjects = [];
    status.classList.remove('status-message--error');
    status.innerHTML = `
      <div class="skeleton-row"></div>
      <div class="skeleton-row"></div>
      <div class="skeleton-row"></div>
    `;
    try {
      const repos = await fetchGithubRepos(username);
      currentProjects = repos
        .filter((repo) => !repo.fork)
        .map((repo) => {
          const flags = classifyProject(repo);
          return {
            id: repo.id,
            name: repo.name,
            description: repo.description,
            htmlUrl: repo.html_url,
            language: repo.language,
            stars: repo.stargazers_count || 0,
            updatedAt: repo.updated_at,
            flags,
          };
        });
      renderProjects(currentProjects, currentFilter);
    } catch (error) {
      status.classList.add('status-message--error');
      status.textContent = 'Unable to load repositories from GitHub.';
      const grid = document.getElementById('projects-grid');
      if (grid) grid.innerHTML = '';
    }
  }
  loadBtn.addEventListener('click', () => {
    const username = usernameInput.value.trim();
    if (!username) return;
    load(username);
  });
  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const filter = button.getAttribute('data-filter') || 'all';
      currentFilter = filter;
      filterButtons.forEach((btn) => btn.classList.remove('chip--filter-active'));
      button.classList.add('chip--filter-active');
      if (currentProjects.length) {
        renderProjects(currentProjects, currentFilter);
      }
    });
  });
  const initialUsername = usernameInput.value.trim();
  if (initialUsername) {
    load(initialUsername);
  }
}

async function fetchF1Season() {
  const response = await fetch('https://ergast.com/api/f1/current.json');
  if (!response.ok) {
    throw new Error(`F1 API error: ${response.status}`);
  }
  const data = await response.json();
  const races = data?.MRData?.RaceTable?.Races || [];
  return races.map((race) => {
    return {
      round: race.round,
      name: race.raceName,
      date: race.date,
      time: race.time,
      circuit: race.Circuit?.circuitName,
      locality: race.Circuit?.Location?.locality,
      country: race.Circuit?.Location?.country,
    };
  });
}

function formatRaceDate(dateString, timeString) {
  if (!dateString) return '';
  let value = dateString;
  if (timeString) {
    value = `${dateString}T${timeString}`;
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    const trimmed = dateString.slice(5);
    return trimmed.replace('-', '/');
  }
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

function renderF1Races(races) {
  const status = document.getElementById('f1-status');
  const grid = document.getElementById('f1-races');
  if (!status || !grid) return;
  grid.innerHTML = '';
  if (!races.length) {
    status.textContent = 'No race data available for the current season.';
    return;
  }
  status.textContent = `Showing ${races.length} races in the current season.`;
  for (const race of races) {
    const card = document.createElement('article');
    card.className = 'f1-card';
    const header = document.createElement('div');
    header.className = 'f1-card__header';
    const round = document.createElement('span');
    round.className = 'f1-card__round';
    round.textContent = `Round ${race.round}`;
    const name = document.createElement('span');
    name.className = 'f1-card__name';
    name.textContent = race.name;
    header.appendChild(round);
    header.appendChild(name);
    const meta = document.createElement('div');
    meta.className = 'f1-card__meta';
    const location = document.createElement('span');
    location.className = 'f1-card__location';
    location.textContent = `${race.locality}, ${race.country}`;
    const date = document.createElement('span');
    date.className = 'f1-card__date';
    date.textContent = formatRaceDate(race.date, race.time);
    meta.appendChild(location);
    meta.appendChild(date);
    const footer = document.createElement('div');
    footer.className = 'f1-card__footer';
    const circuit = document.createElement('span');
    circuit.textContent = race.circuit || 'Circuit';
    const timezone = document.createElement('span');
    timezone.textContent = 'Local time';
    footer.appendChild(circuit);
    footer.appendChild(timezone);
    card.appendChild(header);
    card.appendChild(meta);
    card.appendChild(footer);
    grid.appendChild(card);
  }
}

function initF1Dashboard() {
  const status = document.getElementById('f1-status');
  if (!status) return;
  status.classList.remove('status-message--error');
  status.innerHTML = `
    <div class="skeleton-row"></div>
    <div class="skeleton-row"></div>
  `;
  fetchF1Season()
    .then((races) => {
      renderF1Races(races);
    })
    .catch(() => {
      status.classList.add('status-message--error');
      status.textContent = 'Unable to load F1 season data.';
      const grid = document.getElementById('f1-races');
      if (grid) grid.innerHTML = '';
    });
}

function initDownloadResumeLink() {
  const link = document.getElementById('download-resume-link');
  if (!link) return;
  if (!link.getAttribute('href') || link.getAttribute('href') === '#') {
    link.removeAttribute('href');
    link.setAttribute('role', 'button');
    link.addEventListener('click', () => {
      window.alert('Attach your resume PDF to this link by updating index.html.');
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initNavbar();
  initSmoothScroll();
  initSectionObserver();
  initGithubProjects();
  initF1Dashboard();
  initDownloadResumeLink();
});

