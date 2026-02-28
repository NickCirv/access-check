/**
 * 30+ WCAG 2.2 accessibility rules.
 * Each rule: { id, name, wcag, level, severity, category, check: fn, fix: string }
 *
 * check(parsed) → array of violations: { element, message, line? }
 * Empty array = no violations.
 */

// ─── Helpers ─────────────────────────────────────────────────────────────────

const GENERIC_LINK_TEXT = [
  'click here', 'here', 'read more', 'more', 'link', 'click', 'learn more',
  'this', 'details', 'info', 'continue', 'go', 'visit', 'see more', 'view'
];

const VALID_ARIA_ROLES = new Set([
  'alert', 'alertdialog', 'application', 'article', 'banner', 'button',
  'cell', 'checkbox', 'columnheader', 'combobox', 'complementary',
  'contentinfo', 'definition', 'dialog', 'directory', 'document',
  'feed', 'figure', 'form', 'grid', 'gridcell', 'group', 'heading',
  'img', 'link', 'list', 'listbox', 'listitem', 'log', 'main', 'marquee',
  'math', 'menu', 'menubar', 'menuitem', 'menuitemcheckbox', 'menuitemradio',
  'navigation', 'none', 'note', 'option', 'presentation', 'progressbar',
  'radio', 'radiogroup', 'region', 'row', 'rowgroup', 'rowheader',
  'scrollbar', 'search', 'searchbox', 'separator', 'slider', 'spinbutton',
  'status', 'switch', 'tab', 'table', 'tablist', 'tabpanel', 'term',
  'textbox', 'timer', 'toolbar', 'tooltip', 'tree', 'treegrid', 'treeitem'
]);

const LANDMARK_SELECTORS = ['main', 'nav', 'header', 'footer', 'aside', 'section', 'form'];

const COMMON_AUTOCOMPLETE_FIELDS = {
  email: 'email',
  name: 'name',
  'first-name': 'given-name',
  firstname: 'given-name',
  'last-name': 'family-name',
  lastname: 'family-name',
  address: 'street-address',
  city: 'address-level2',
  zip: 'postal-code',
  phone: 'tel',
  tel: 'tel'
};

function hasVisibleText(el) {
  const text = (el.textContent || '').trim();
  return text.length > 0;
}

function getAttr(el, name) {
  return el.getAttribute(name) || '';
}

function elementsOf(root, selector) {
  try {
    return root.querySelectorAll(selector) || [];
  } catch {
    return [];
  }
}

function isFocusable(el) {
  const tag = (el.rawTagName || '').toLowerCase();
  const focusableTags = ['a', 'button', 'input', 'select', 'textarea', 'details', 'summary'];
  if (focusableTags.includes(tag)) return true;
  const tabindex = getAttr(el, 'tabindex');
  if (tabindex !== '' && parseInt(tabindex, 10) >= 0) return true;
  return false;
}

// ─── Rule Definitions ─────────────────────────────────────────────────────────

export const rules = [

  // ── Images & Media (WCAG 1.1) ────────────────────────────────────────────

  {
    id: 'img-alt-missing',
    name: 'Images missing alt attribute',
    wcag: '1.1.1',
    level: 'A',
    severity: 'critical',
    category: 'Images & Media',
    fix: 'Add descriptive alt text to each <img>. For decorative images, use alt="".',
    check({ root }) {
      return elementsOf(root, 'img')
        .filter(el => el.getAttribute('alt') === null || el.getAttribute('alt') === undefined)
        .map(el => ({ element: el, message: `<img> missing alt attribute` }));
    }
  },

  {
    id: 'img-alt-empty-non-decorative',
    name: 'Non-decorative images with empty alt',
    wcag: '1.1.1',
    level: 'A',
    severity: 'warning',
    category: 'Images & Media',
    fix: 'Add descriptive alt text. Only use alt="" for purely decorative images that convey no information.',
    check({ root }) {
      return elementsOf(root, 'img')
        .filter(el => {
          // Only flag images that explicitly have alt=""
          const alt = el.getAttribute('alt');
          if (alt === null || alt === undefined) return false; // Caught by img-alt-missing
          if (alt !== '') return false; // Has non-empty alt
          const role = getAttr(el, 'role');
          if (role === 'presentation' || role === 'none') return false;
          const src = getAttr(el, 'src').toLowerCase();
          // Heuristic: decorative images often have "decor", "bg", "background" in name
          const likelyDecorative = /decor|bg[-_]|background|spacer|separator/.test(src);
          return !likelyDecorative;
        })
        .map(el => ({ element: el, message: `<img> has empty alt="" — verify it is decorative` }));
    }
  },

  {
    id: 'svg-no-label',
    name: 'SVG elements without accessible label',
    wcag: '1.1.1',
    level: 'A',
    severity: 'warning',
    category: 'Images & Media',
    fix: 'Add <title> as first child of <svg>, or add aria-label/aria-labelledby to the <svg> element.',
    check({ root }) {
      return elementsOf(root, 'svg')
        .filter(el => {
          const role = getAttr(el, 'role');
          if (role === 'presentation' || role === 'none') return false;
          if (getAttr(el, 'aria-label')) return false;
          if (getAttr(el, 'aria-labelledby')) return false;
          const title = el.querySelector('title');
          if (title && title.textContent.trim()) return false;
          return true;
        })
        .map(el => ({ element: el, message: 'SVG has no accessible label (title, aria-label, or aria-labelledby)' }));
    }
  },

  {
    id: 'video-no-captions',
    name: 'Video elements without captions',
    wcag: '1.2.2',
    level: 'A',
    severity: 'serious',
    category: 'Images & Media',
    fix: 'Add a <track kind="captions"> element inside <video> with a valid .vtt caption file.',
    check({ root }) {
      return elementsOf(root, 'video')
        .filter(el => {
          const tracks = el.querySelectorAll('track') || [];
          const hasCaptions = Array.from(tracks).some(t => {
            const kind = getAttr(t, 'kind').toLowerCase();
            return kind === 'captions' || kind === 'subtitles';
          });
          return !hasCaptions;
        })
        .map(el => ({ element: el, message: '<video> has no captions or subtitle track' }));
    }
  },

  {
    id: 'audio-no-transcript',
    name: 'Audio elements without text alternative',
    wcag: '1.2.1',
    level: 'A',
    severity: 'serious',
    category: 'Images & Media',
    fix: 'Add a <track kind="captions"> to <audio>, or provide a text transcript adjacent to the audio element.',
    check({ root }) {
      return elementsOf(root, 'audio')
        .filter(el => {
          const tracks = el.querySelectorAll('track') || [];
          return Array.from(tracks).length === 0;
        })
        .map(el => ({ element: el, message: '<audio> has no caption track or transcript' }));
    }
  },

  {
    id: 'iframe-no-title',
    name: 'iframes without title attribute',
    wcag: '4.1.2',
    level: 'A',
    severity: 'serious',
    category: 'Images & Media',
    fix: 'Add a descriptive title attribute to the <iframe> (e.g., title="YouTube video: Product Demo").',
    check({ root }) {
      return elementsOf(root, 'iframe')
        .filter(el => {
          const title = getAttr(el, 'title').trim();
          return !title;
        })
        .map(el => ({ element: el, message: '<iframe> missing title attribute' }));
    }
  },

  // ── Structure & Semantics (WCAG 1.3, 2.4) ───────────────────────────────

  {
    id: 'no-h1',
    name: 'Page missing <h1> heading',
    wcag: '2.4.6',
    level: 'AA',
    severity: 'serious',
    category: 'Structure & Semantics',
    fix: 'Add a single <h1> that describes the main topic or purpose of the page.',
    check({ root }) {
      const h1s = elementsOf(root, 'h1').filter(el => el.textContent.trim());
      if (h1s.length === 0) {
        return [{ element: null, message: 'Page has no <h1> heading' }];
      }
      return [];
    }
  },

  {
    id: 'heading-skip',
    name: 'Heading levels are skipped',
    wcag: '1.3.1',
    level: 'A',
    severity: 'warning',
    category: 'Structure & Semantics',
    fix: 'Use sequential heading levels (h1, h2, h3...). Do not skip from h1 to h3 without an h2.',
    check({ root }) {
      const headings = elementsOf(root, 'h1, h2, h3, h4, h5, h6');
      const violations = [];
      let prev = 0;

      for (const el of headings) {
        const level = parseInt(el.rawTagName.replace('h', ''), 10);
        if (prev > 0 && level > prev + 1) {
          violations.push({
            element: el,
            message: `Heading level skipped: h${prev} → h${level}`
          });
        }
        prev = level;
      }

      return violations;
    }
  },

  {
    id: 'html-lang-missing',
    name: '<html> element missing lang attribute',
    wcag: '3.1.1',
    level: 'A',
    severity: 'serious',
    category: 'Structure & Semantics',
    fix: 'Add a lang attribute to the <html> element (e.g., <html lang="en">).',
    check({ root }) {
      const html = root.querySelector('html');
      if (!html) return [];
      const lang = getAttr(html, 'lang').trim();
      if (!lang) {
        return [{ element: html, message: '<html> missing lang attribute' }];
      }
      return [];
    }
  },

  {
    id: 'page-title-missing',
    name: 'Page missing <title> element',
    wcag: '2.4.2',
    level: 'A',
    severity: 'critical',
    category: 'Structure & Semantics',
    fix: 'Add a descriptive <title> inside <head> that uniquely identifies the page.',
    check({ root }) {
      const title = root.querySelector('title');
      if (!title || !title.textContent.trim()) {
        return [{ element: null, message: 'Page is missing a <title> element or title is empty' }];
      }
      return [];
    }
  },

  {
    id: 'table-no-headers',
    name: 'Data tables missing header cells',
    wcag: '1.3.1',
    level: 'A',
    severity: 'serious',
    category: 'Structure & Semantics',
    fix: 'Add <th> elements to identify row or column headers. Use scope="col" or scope="row" as appropriate.',
    check({ root }) {
      return elementsOf(root, 'table')
        .filter(el => {
          const role = getAttr(el, 'role');
          if (role === 'presentation' || role === 'none') return false;
          const headers = el.querySelectorAll('th') || [];
          return Array.from(headers).length === 0;
        })
        .map(el => ({ element: el, message: '<table> has no <th> header cells' }));
    }
  },

  {
    id: 'no-landmark-regions',
    name: 'Page missing landmark regions',
    wcag: '2.4.1',
    level: 'A',
    severity: 'warning',
    category: 'Structure & Semantics',
    fix: 'Add landmark elements: <main>, <nav>, <header>, <footer>. Or use ARIA role="main", role="navigation" etc.',
    check({ root }) {
      const hasLandmark = LANDMARK_SELECTORS.some(sel => {
        try {
          const els = root.querySelectorAll(sel);
          return els && els.length > 0;
        } catch {
          return false;
        }
      });

      const hasAriaLandmark = ['main', 'navigation', 'banner', 'contentinfo'].some(role => {
        try {
          const els = root.querySelectorAll(`[role="${role}"]`);
          return els && els.length > 0;
        } catch {
          return false;
        }
      });

      if (!hasLandmark && !hasAriaLandmark) {
        return [{ element: null, message: 'Page has no landmark regions (main, nav, header, footer)' }];
      }
      return [];
    }
  },

  {
    id: 'form-input-no-label',
    name: 'Form inputs without associated labels',
    wcag: '1.3.1',
    level: 'A',
    severity: 'critical',
    category: 'Structure & Semantics',
    fix: 'Add <label for="inputId"> matching the input id, or add aria-label/aria-labelledby directly to the input.',
    check({ root }) {
      const inputs = elementsOf(root, 'input, select, textarea').filter(el => {
        const type = getAttr(el, 'type').toLowerCase();
        return !['hidden', 'submit', 'reset', 'button', 'image'].includes(type);
      });

      return inputs.filter(el => {
        if (getAttr(el, 'aria-label').trim()) return false;
        if (getAttr(el, 'aria-labelledby').trim()) return false;
        if (getAttr(el, 'title').trim()) return false;

        const id = getAttr(el, 'id');
        if (id) {
          try {
            const label = root.querySelector(`label[for="${id}"]`);
            if (label) return false;
          } catch {
            // ignore
          }
        }

        // Check if wrapped in <label>
        let parent = el.parentNode;
        while (parent) {
          if ((parent.rawTagName || '').toLowerCase() === 'label') return false;
          parent = parent.parentNode;
        }

        return true;
      }).map(el => ({ element: el, message: `<${el.rawTagName}> has no associated label` }));
    }
  },

  // ── Color & Contrast (WCAG 1.4) ──────────────────────────────────────────

  {
    id: 'small-font-no-lineheight',
    name: 'Small text without adequate line height',
    wcag: '1.4.12',
    level: 'AA',
    severity: 'info',
    category: 'Color & Contrast',
    fix: 'Set line-height to at least 1.5 for body text. Use relative units (em, rem) not px.',
    check({ root }) {
      const violations = [];
      const withStyle = elementsOf(root, '[style]');

      for (const el of withStyle) {
        const style = getAttr(el, 'style');
        const fontSizeMatch = style.match(/font-size:\s*(\d+(?:\.\d+)?)px/);
        const lineHeightMatch = style.match(/line-height:\s*(\d+(?:\.\d+)?)/);

        if (fontSizeMatch) {
          const fontSize = parseFloat(fontSizeMatch[1]);
          if (fontSize < 16 && !lineHeightMatch) {
            violations.push({
              element: el,
              message: `Inline font-size: ${fontSize}px without line-height (text may be hard to read)`
            });
          }
        }
      }
      return violations;
    }
  },

  {
    id: 'color-only-indicator',
    name: 'Potential color-only information indicators',
    wcag: '1.4.1',
    level: 'A',
    severity: 'warning',
    category: 'Color & Contrast',
    fix: 'Do not rely on color alone to convey information. Add icons, patterns, or text labels alongside color.',
    check({ root }) {
      const violations = [];
      // Check for elements that have only inline color with no other indicator
      const colored = elementsOf(root, '[style*="color:"], [style*="color :"]');
      for (const el of colored) {
        const style = getAttr(el, 'style');
        if (style.includes('color:') && !style.includes('border') && !style.includes('background')) {
          const text = (el.textContent || '').trim();
          if (text.length < 3 && !getAttr(el, 'aria-label')) {
            violations.push({
              element: el,
              message: `Short colored text "${text}" may rely on color alone to convey meaning`
            });
          }
        }
      }
      return violations;
    }
  },

  // ── Navigation (WCAG 2.1, 2.4) ───────────────────────────────────────────

  {
    id: 'link-no-href',
    name: 'Links missing href attribute',
    wcag: '2.1.1',
    level: 'A',
    severity: 'warning',
    category: 'Navigation',
    fix: 'Add a valid href to <a> elements. Use <button> for actions that do not navigate.',
    check({ root }) {
      return elementsOf(root, 'a')
        .filter(el => {
          const href = el.getAttribute('href');
          return href === null || href.trim() === '' || href.trim() === '#';
        })
        .filter(el => !getAttr(el, 'aria-label'))
        .map(el => ({ element: el, message: '<a> has missing, empty, or placeholder href="#"' }));
    }
  },

  {
    id: 'link-generic-text',
    name: 'Links with generic or meaningless text',
    wcag: '2.4.4',
    level: 'A',
    severity: 'warning',
    category: 'Navigation',
    fix: 'Use descriptive link text that explains the destination or action (e.g., "View pricing plans" not "Click here").',
    check({ root }) {
      return elementsOf(root, 'a')
        .filter(el => {
          if (getAttr(el, 'aria-label').trim()) return false;
          if (getAttr(el, 'aria-labelledby').trim()) return false;
          const text = (el.textContent || '').trim().toLowerCase();
          return GENERIC_LINK_TEXT.includes(text);
        })
        .map(el => ({
          element: el,
          message: `Link text "${(el.textContent || '').trim()}" is too generic to be descriptive`
        }));
    }
  },

  {
    id: 'no-skip-link',
    name: 'Page missing skip navigation link',
    wcag: '2.4.1',
    level: 'A',
    severity: 'warning',
    category: 'Navigation',
    fix: 'Add <a href="#main" class="skip-link">Skip to main content</a> as the first focusable element on the page.',
    check({ root }) {
      const links = elementsOf(root, 'a[href]');
      if (links.length === 0) return [];

      // Look for a skip link — usually the first link, points to #main or #content
      const hasSkipLink = Array.from(links).slice(0, 5).some(el => {
        const href = getAttr(el, 'href').toLowerCase();
        const text = (el.textContent || '').toLowerCase();
        return (
          href.startsWith('#') &&
          (text.includes('skip') || text.includes('main') || text.includes('content') || text.includes('jump'))
        );
      });

      if (!hasSkipLink) {
        return [{ element: null, message: 'No skip navigation link found at top of page' }];
      }
      return [];
    }
  },

  {
    id: 'tabindex-positive',
    name: 'Positive tabindex values disrupt tab order',
    wcag: '2.4.3',
    level: 'A',
    severity: 'serious',
    category: 'Navigation',
    fix: 'Remove positive tabindex values. Use tabindex="0" to make elements focusable without reordering.',
    check({ root }) {
      return elementsOf(root, '[tabindex]')
        .filter(el => {
          const val = parseInt(getAttr(el, 'tabindex'), 10);
          return !isNaN(val) && val > 0;
        })
        .map(el => ({
          element: el,
          message: `tabindex="${getAttr(el, 'tabindex')}" — positive values disrupt natural tab order`
        }));
    }
  },

  {
    id: 'onclick-non-interactive',
    name: 'onClick on non-interactive elements without keyboard access',
    wcag: '2.1.1',
    level: 'A',
    severity: 'serious',
    category: 'Navigation',
    fix: 'Use <button> or <a> instead of div/span with onclick. If custom element required, add role, tabindex="0", and onkeydown handler.',
    check({ root }) {
      const INTERACTIVE_TAGS = new Set(['a', 'button', 'input', 'select', 'textarea', 'details', 'summary', 'label']);
      return elementsOf(root, '[onclick]')
        .filter(el => {
          const tag = (el.rawTagName || '').toLowerCase();
          if (INTERACTIVE_TAGS.has(tag)) return false;
          const role = getAttr(el, 'role').toLowerCase();
          if (['button', 'link', 'menuitem', 'option', 'checkbox', 'radio', 'tab'].includes(role)) return false;
          const tabindex = getAttr(el, 'tabindex');
          if (tabindex !== '' && parseInt(tabindex, 10) >= 0) return false;
          return true;
        })
        .map(el => ({
          element: el,
          message: `<${el.rawTagName}> has onclick but is not keyboard-accessible (no role, no tabindex)`
        }));
    }
  },

  // ── Forms (WCAG 3.3) ─────────────────────────────────────────────────────

  {
    id: 'input-no-autocomplete',
    name: 'Common form fields missing autocomplete attribute',
    wcag: '1.3.5',
    level: 'AA',
    severity: 'info',
    category: 'Forms',
    fix: 'Add autocomplete attributes to common fields: autocomplete="email", "name", "tel", "street-address", etc.',
    check({ root }) {
      const violations = [];
      const inputs = elementsOf(root, 'input[type], input:not([type])');

      for (const el of inputs) {
        if (getAttr(el, 'autocomplete')) continue;

        const name = getAttr(el, 'name').toLowerCase();
        const id = getAttr(el, 'id').toLowerCase();
        const type = getAttr(el, 'type').toLowerCase();

        const key = Object.keys(COMMON_AUTOCOMPLETE_FIELDS).find(k =>
          name.includes(k) || id.includes(k) || type === k
        );

        if (key) {
          violations.push({
            element: el,
            message: `<input> appears to be "${key}" field but has no autocomplete attribute (suggest: autocomplete="${COMMON_AUTOCOMPLETE_FIELDS[key]}")`
          });
        }
      }
      return violations;
    }
  },

  {
    id: 'required-no-aria-required',
    name: 'Required fields missing aria-required',
    wcag: '3.3.2',
    level: 'A',
    severity: 'warning',
    category: 'Forms',
    fix: 'Add aria-required="true" to required form fields alongside the HTML required attribute.',
    check({ root }) {
      return elementsOf(root, '[required]')
        .filter(el => {
          const tag = (el.rawTagName || '').toLowerCase();
          if (!['input', 'select', 'textarea'].includes(tag)) return false;
          return !getAttr(el, 'aria-required');
        })
        .map(el => ({
          element: el,
          message: `<${el.rawTagName}> has required attribute but no aria-required="true"`
        }));
    }
  },

  // ── ARIA (WCAG 4.1) ──────────────────────────────────────────────────────

  {
    id: 'aria-invalid-role',
    name: 'Invalid ARIA roles',
    wcag: '4.1.2',
    level: 'A',
    severity: 'serious',
    category: 'ARIA',
    fix: 'Use valid WAI-ARIA roles. See https://www.w3.org/TR/wai-aria/#role_definitions for the full list.',
    check({ root }) {
      return elementsOf(root, '[role]')
        .filter(el => {
          const role = getAttr(el, 'role').trim().toLowerCase();
          return role && !VALID_ARIA_ROLES.has(role);
        })
        .map(el => ({
          element: el,
          message: `Invalid ARIA role: "${getAttr(el, 'role')}" — not a recognized WAI-ARIA role`
        }));
    }
  },

  {
    id: 'aria-hidden-focusable',
    name: 'aria-hidden="true" on focusable elements',
    wcag: '4.1.2',
    level: 'A',
    severity: 'critical',
    category: 'ARIA',
    fix: 'Remove aria-hidden="true" from focusable elements, or remove them from the tab order with tabindex="-1".',
    check({ root }) {
      return elementsOf(root, '[aria-hidden="true"]')
        .filter(el => isFocusable(el))
        .map(el => ({
          element: el,
          message: `<${el.rawTagName}> is focusable but has aria-hidden="true" — invisible to AT users`
        }));
    }
  },

  {
    id: 'duplicate-ids',
    name: 'Duplicate ID attributes on page',
    wcag: '4.1.1',
    level: 'A',
    severity: 'serious',
    category: 'ARIA',
    fix: 'Ensure all id attributes are unique within a page. Duplicate IDs break ARIA relationships and label associations.',
    check({ root }) {
      const seen = new Map();
      const violations = [];

      elementsOf(root, '[id]').forEach(el => {
        const id = getAttr(el, 'id');
        if (!id) return;
        if (seen.has(id)) {
          violations.push({
            element: el,
            message: `Duplicate id="${id}" — IDs must be unique per page`
          });
        } else {
          seen.set(id, el);
        }
      });

      return violations;
    }
  },

  {
    id: 'icon-button-no-label',
    name: 'Icon-only buttons without accessible label',
    wcag: '4.1.2',
    level: 'A',
    severity: 'critical',
    category: 'ARIA',
    fix: 'Add aria-label to icon-only buttons (e.g., aria-label="Close dialog"). Or add visually hidden text inside the button.',
    check({ root }) {
      const violations = [];
      const buttons = elementsOf(root, 'button, [role="button"]');

      for (const el of buttons) {
        const ariaLabel = getAttr(el, 'aria-label').trim();
        const ariaLabelledby = getAttr(el, 'aria-labelledby').trim();
        if (ariaLabel || ariaLabelledby) continue;

        const textContent = (el.textContent || '').trim();
        if (textContent && textContent.length > 1) continue;

        // Check for icon patterns: single char, emoji, or only contains img/svg/i
        const hasOnlyIcons = el.childNodes.every(child => {
          const tag = (child.rawTagName || '').toLowerCase();
          return ['svg', 'img', 'i', 'span', 'em'].includes(tag) ||
            (child.nodeType === 3 && !child.rawText.trim());
        });

        if (hasOnlyIcons || textContent.length <= 1) {
          violations.push({
            element: el,
            message: `<${el.rawTagName}> appears to be icon-only with no accessible label`
          });
        }
      }

      return violations;
    }
  },

  {
    id: 'aria-labelledby-ref',
    name: 'aria-labelledby references non-existent IDs',
    wcag: '4.1.2',
    level: 'A',
    severity: 'serious',
    category: 'ARIA',
    fix: 'Ensure every ID in aria-labelledby refers to an existing element on the page.',
    check({ root }) {
      const violations = [];
      const withLabelledby = elementsOf(root, '[aria-labelledby]');

      for (const el of withLabelledby) {
        const ids = getAttr(el, 'aria-labelledby').trim().split(/\s+/).filter(Boolean);
        for (const id of ids) {
          try {
            const target = root.querySelector(`#${id}`);
            if (!target) {
              violations.push({
                element: el,
                message: `aria-labelledby="${id}" — element with id="${id}" not found`
              });
            }
          } catch {
            // ignore invalid selectors
          }
        }
      }

      return violations;
    }
  },

  {
    id: 'aria-describedby-ref',
    name: 'aria-describedby references non-existent IDs',
    wcag: '4.1.2',
    level: 'A',
    severity: 'warning',
    category: 'ARIA',
    fix: 'Ensure every ID in aria-describedby refers to an existing element on the page.',
    check({ root }) {
      const violations = [];
      const withDescribedby = elementsOf(root, '[aria-describedby]');

      for (const el of withDescribedby) {
        const ids = getAttr(el, 'aria-describedby').trim().split(/\s+/).filter(Boolean);
        for (const id of ids) {
          try {
            const target = root.querySelector(`#${id}`);
            if (!target) {
              violations.push({
                element: el,
                message: `aria-describedby="${id}" — element with id="${id}" not found`
              });
            }
          } catch {
            // ignore
          }
        }
      }

      return violations;
    }
  },

  {
    id: 'button-empty',
    name: 'Empty button elements',
    wcag: '4.1.2',
    level: 'A',
    severity: 'critical',
    category: 'ARIA',
    fix: 'Add descriptive text, aria-label, or aria-labelledby to all <button> elements.',
    check({ root }) {
      return elementsOf(root, 'button')
        .filter(el => {
          const ariaLabel = getAttr(el, 'aria-label').trim();
          const ariaLabelledby = getAttr(el, 'aria-labelledby').trim();
          const title = getAttr(el, 'title').trim();
          const text = (el.textContent || '').trim();
          return !ariaLabel && !ariaLabelledby && !title && !text;
        })
        .map(el => ({ element: el, message: '<button> has no text content or accessible label' }));
    }
  },

  {
    id: 'link-empty',
    name: 'Empty link elements',
    wcag: '2.4.4',
    level: 'A',
    severity: 'serious',
    category: 'Navigation',
    fix: 'Add descriptive text or aria-label to all <a> elements. Empty links confuse screen reader users.',
    check({ root }) {
      return elementsOf(root, 'a')
        .filter(el => {
          const ariaLabel = getAttr(el, 'aria-label').trim();
          const ariaLabelledby = getAttr(el, 'aria-labelledby').trim();
          const title = getAttr(el, 'title').trim();
          const text = (el.textContent || '').trim();
          // Only if it has an href (empty anchors are placeholders, not links)
          const href = el.getAttribute('href');
          return href !== null && !ariaLabel && !ariaLabelledby && !title && !text;
        })
        .map(el => ({ element: el, message: '<a> has href but no text content or accessible label' }));
    }
  },

  {
    id: 'lang-attribute-invalid',
    name: 'Invalid lang attribute value',
    wcag: '3.1.1',
    level: 'A',
    severity: 'warning',
    category: 'Structure & Semantics',
    fix: 'Use a valid BCP 47 language tag (e.g., "en", "en-US", "fr", "ar"). See https://r12a.github.io/app-subtags/',
    check({ root }) {
      const html = root.querySelector('html');
      if (!html) return [];
      const lang = getAttr(html, 'lang').trim();
      if (!lang) return []; // Caught by html-lang-missing

      // Basic BCP47 validation — 2-3 letter language code
      if (!/^[a-zA-Z]{2,3}(-[a-zA-Z0-9]{2,8})*$/.test(lang)) {
        return [{
          element: html,
          message: `lang="${lang}" does not appear to be a valid BCP 47 language tag`
        }];
      }
      return [];
    }
  },

  {
    id: 'input-type-text-no-pattern',
    name: 'Password fields without autocomplete',
    wcag: '1.3.5',
    level: 'AA',
    severity: 'info',
    category: 'Forms',
    fix: 'Add autocomplete="current-password" or autocomplete="new-password" to password fields.',
    check({ root }) {
      return elementsOf(root, 'input[type="password"]')
        .filter(el => !getAttr(el, 'autocomplete'))
        .map(el => ({
          element: el,
          message: '<input type="password"> missing autocomplete attribute'
        }));
    }
  },

  {
    id: 'meta-viewport-scalable',
    name: 'Viewport meta tag disables zoom',
    wcag: '1.4.4',
    level: 'AA',
    severity: 'critical',
    category: 'Structure & Semantics',
    fix: 'Remove user-scalable=no and maximum-scale restrictions from viewport meta tag.',
    check({ root }) {
      const metas = elementsOf(root, 'meta[name="viewport"]');
      const violations = [];
      for (const el of metas) {
        const content = getAttr(el, 'content').toLowerCase();
        if (content.includes('user-scalable=no') || content.includes('maximum-scale=1')) {
          violations.push({
            element: el,
            message: `viewport meta disables user zoom: "${getAttr(el, 'content')}"`
          });
        }
      }
      return violations;
    }
  },

  {
    id: 'table-caption',
    name: 'Complex tables missing caption or summary',
    wcag: '1.3.1',
    level: 'A',
    severity: 'info',
    category: 'Structure & Semantics',
    fix: 'Add <caption> as first child of <table> to describe the table\'s purpose.',
    check({ root }) {
      return elementsOf(root, 'table')
        .filter(el => {
          const role = getAttr(el, 'role');
          if (role === 'presentation' || role === 'none') return false;
          const ths = el.querySelectorAll('th') || [];
          if (Array.from(ths).length === 0) return false; // handled by table-no-headers
          const caption = el.querySelector('caption');
          const summary = getAttr(el, 'summary');
          const ariaLabel = getAttr(el, 'aria-label');
          return !caption && !summary && !ariaLabel;
        })
        .map(el => ({ element: el, message: '<table> has headers but no caption, summary, or aria-label' }));
    }
  }

];

export const SEVERITY_ORDER = ['critical', 'serious', 'warning', 'info'];

export function filterRulesByLevel(wcagLevel) {
  const levelOrder = { A: 1, AA: 2, AAA: 3 };
  const maxLevel = levelOrder[wcagLevel] || 2;
  return rules.filter(r => (levelOrder[r.level] || 1) <= maxLevel);
}
