const yearEl = document.getElementById('year');
const signupForm = document.getElementById('signup-form');
const formMessage = document.getElementById('form-message');
const picnicForm = document.getElementById('picnic-registration-form');
const picnicFormMessage = document.getElementById('picnic-form-message');

const themeToggle = document.querySelector('.theme-toggle');
const navToggle = document.querySelector('.nav-toggle');

const themePreferenceKey = 'site-theme';
const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');

function setTheme(theme) {
  if (theme === 'system') {
    delete document.documentElement.dataset.theme;
  } else {
    document.documentElement.dataset.theme = theme;
  }

  if (themeToggle) {
    const activeTheme = theme === 'system' ? (systemTheme.matches ? 'dark' : 'light') : theme;
    themeToggle.textContent = activeTheme === 'dark' ? 'Light mode' : 'Dark mode';
    themeToggle.setAttribute('aria-pressed', String(activeTheme === 'dark'));
    themeToggle.setAttribute('aria-label', `Color theme: ${theme}. Click to change theme.`);
    themeToggle.title = `Color theme: ${theme}`;
  }
}

if (themeToggle) {
  let savedTheme = 'system';
  try {
    const storedTheme = localStorage.getItem(themePreferenceKey);
    if (storedTheme === 'system' || storedTheme === 'dark' || storedTheme === 'light') {
      savedTheme = storedTheme;
    }
  } catch (error) {
    // Theme selection still works for this visit when storage is unavailable.
  }

  setTheme(savedTheme);

  themeToggle.addEventListener('click', () => {
    const activeTheme = document.documentElement.dataset.theme ||
      (systemTheme.matches ? 'dark' : 'light');
    const currentPreference = document.documentElement.dataset.theme || 'system';
    const themeCycle = systemTheme.matches
      ? ['system', 'light', 'dark']
      : ['system', 'dark', 'light'];
    const nextTheme = themeCycle[(themeCycle.indexOf(currentPreference) + 1) % themeCycle.length];

    setTheme(nextTheme);
    try {
      localStorage.setItem(themePreferenceKey, nextTheme);
    } catch (error) {
      // The selected theme remains applied until the page is closed.
    }
  });

  systemTheme.addEventListener('change', () => {
    if (!document.documentElement.dataset.theme) {
      setTheme('system');
    }
  });
}

if (navToggle) {
  const nav = navToggle.closest('.nav');
  const closeNav = () => {
    nav.classList.remove('nav-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open navigation menu');
    navToggle.textContent = 'Menu';
  };

  navToggle.addEventListener('click', () => {
    const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
    if (isOpen) {
      closeNav();
    } else {
      navToggle.setAttribute('aria-expanded', 'true');
      navToggle.setAttribute('aria-label', 'Close navigation menu');
      navToggle.textContent = 'Close';
      nav.classList.add('nav-open');
    }
  });

  document.querySelectorAll('.nav-links a').forEach((link) => {
    link.addEventListener('click', closeNav);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
      closeNav();
      navToggle.focus();
    }
  });

  document.addEventListener('click', (event) => {
    if (!nav.contains(event.target) && navToggle.getAttribute('aria-expanded') === 'true') {
      closeNav();
    }
  });
}

if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}

if (signupForm && formMessage) {
  signupForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const submitButton = signupForm.querySelector('button[type="submit"]');
    const originalLabel = submitButton ? submitButton.textContent : 'Join the Mission';

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = 'Sending...';
    }

    try {
      const response = await fetch(signupForm.action, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          firstName: signupForm.firstName.value,
          lastName: signupForm.lastName.value,
          email: signupForm.email.value,
          prayerRequest: signupForm.prayerRequest.value,
        }),
      });

      if (response.ok) {
        formMessage.textContent = 'Thank you for joining the mission. Check your inbox for resources and next steps.';
        signupForm.reset();
      } else {
        throw new Error('Submission failed');
      }
    } catch (error) {
      formMessage.textContent = 'There was an issue submitting your sign-up. Please try again or email us directly.';
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = originalLabel;
      }
    }
  });
}

if (picnicForm && picnicFormMessage) {
  picnicForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const submitButton = picnicForm.querySelector('button[type="submit"]');
    const originalLabel = submitButton ? submitButton.textContent : 'Register for the Gathering';

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = 'Submitting...';
    }

    try {
      const response = await fetch(picnicForm.action, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(Object.fromEntries(new FormData(picnicForm).entries())),
      });

      if (response.ok) {
        picnicFormMessage.textContent = 'Thank you for registering! We will share the date and time with you.';
        picnicForm.reset();
      } else {
        throw new Error('Registration submission failed');
      }
    } catch (error) {
      picnicFormMessage.textContent = 'We could not submit your registration. Please try again later.';
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = originalLabel;
      }
    }
  });
}
