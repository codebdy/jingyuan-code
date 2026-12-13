// Markdown pass for long articles, as a Sätteri hast plugin (Astro 7's default Markdown processor; no extra
// dependencies). Registered on the processor by the small integration in astro.config.mjs.
// - h2/h3 get a stable github-style id (Astro's heading-ids plugin keeps ids that already exist) and a trailing
//   "#" anchor link;
// - a paragraph holding only an image becomes <figure>; an italic-only paragraph right after it becomes its <figcaption>;
// - every <table> is wrapped in a focusable horizontal-scroll region, so wide tables scroll on phones, not the page;
// - pipeline-delivered guides carry `cta` entries in their frontmatter ({anchor: <module id>, label, text, url?}); each
//   is rendered as an inquiry box at the end of its module (the body marks modules with <!-- module:x --> /
//   <!-- /module:x -->). An entry without a url points to the contact form.
// Styling lives in the post template (Tailwind arbitrary selectors on the prose container).

const CONTACT_FORM = '/contact/#contact-form';
const el = (tagName, properties, children = []) => ({ type: 'element', tagName, properties, children });
const text = value => ({ type: 'text', value: String(value) });
const isBlank = node => node.type === 'text' && !String(node.value).trim();
const kids = node => (node?.children ?? []).filter(child => !isBlank(child));

function slugify(value) {
  return value.toLowerCase().trim().replace(/[^\p{L}\p{N}\s-]/gu, '').replace(/\s/g, '-');
}

function onlyChild(node, tagName) {
  const list = kids(node);
  return node?.type === 'element' && node.tagName === 'p' && list.length === 1 && list[0].type === 'element' && list[0].tagName === tagName ? list[0] : null;
}

function ctaBox(cta) {
  const children = [el('p', { className: ['cta-eyebrow'] }, [text('Next step')])];
  if (cta.text) children.push(el('p', { className: ['cta-text'] }, [text(cta.text)]));
  children.push(el('a', { href: cta.url || cta.destination || CONTACT_FORM, className: ['cta-link'] }, [text(cta.label)]));
  return el('aside', { className: ['post-cta'], ariaLabel: String(cta.label) }, children);
}

function moduleEnd(value) {
  const match = /^(?:<!--)?\s*\/module:([\w-]+)\s*(?:-->)?$/.exec(String(value ?? '').trim());
  return match?.[1];
}

export function markdownProse() {
  const used = new Map();
  const ctaAt = (node, value, ctx) => {
    const anchor = moduleEnd(value);
    const ctas = ctx.data.astro?.frontmatter?.cta;
    if (!anchor || !Array.isArray(ctas)) return;
    const boxes = ctas.filter(cta => cta && cta.anchor === anchor && cta.label).map(ctaBox);
    if (boxes.length) ctx.insertBefore(node, boxes);
  };
  return {
    name: 'xjy-markdown-prose',
    element: [
      {
        filter: ['h2', 'h3'],
        visit(node, ctx) {
          const label = ctx.textContent(node).trim();
          let id = typeof node.properties?.id === 'string' ? node.properties.id : '';
          if (!id) {
            const base = slugify(label) || 'section';
            const n = used.get(base) ?? 0;
            used.set(base, n + 1);
            id = n ? `${base}-${n}` : base;
            ctx.setProperty(node, 'id', id);
          }
          ctx.appendChild(node, el('a', { href: `#${id}`, className: ['heading-anchor'], ariaLabel: `Link to section: ${label}` }, [text('#')]));
        },
      },
      {
        filter: ['table'],
        visit(node, ctx) {
          ctx.wrapNode(node, el('div', { className: ['table-scroll'], role: 'region', tabIndex: 0, ariaLabel: 'Table (scrolls sideways on small screens)' }));
        },
      },
      {
        filter: ['p'],
        visit(node, ctx) {
          const image = onlyChild(node, 'img');
          if (!image) return;
          const parent = ctx.parent(node);
          const index = ctx.indexOf(node);
          let next;
          for (let i = (index ?? -1) + 1; parent && i < parent.children.length; i++) {
            if (!isBlank(parent.children[i])) { next = parent.children[i]; break; }
          }
          const caption = onlyChild(next, 'em');
          const figure = el('figure', {}, [image]);
          if (caption) {
            figure.children.push(el('figcaption', {}, caption.children));
            ctx.removeNode(next);
          }
          ctx.replaceNode(node, figure);
        },
      },
    ],
    comment(node, ctx) { ctaAt(node, node.value, ctx); },
    raw(node, ctx) { ctaAt(node, node.value, ctx); },
  };
}
