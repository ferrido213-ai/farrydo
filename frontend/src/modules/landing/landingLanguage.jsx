/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Globe } from 'lucide-react';

/**
 * Language choice for the marketing site: English, Hindi, Gujarati.
 *
 * The pages and the CMS copy stay in English. After React renders, matching
 * phrases are swapped in place inside the existing text nodes, so no element is
 * added or removed and React never notices. That covers all eight pages, the
 * booking popup and the admin-edited copy without threading a t() through each.
 */
export const LANDING_LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'gu', label: 'ગુજરાતી' },
];

const STORAGE_KEY = 'ferrido_site_language';
const ATTRIBUTES = ['placeholder', 'aria-label', 'title'];
const SKIP = 'style, script, svg, textarea, [data-no-translate]';
const GUJARATI_FONT =
  'https://fonts.googleapis.com/css2?family=Hind+Vadodara:wght@400;500;600;700&display=swap';

const identity = (text) => text;

const LanguageContext = createContext({ lang: 'en', setLang: () => {}, t: identity });

export const useLandingLanguage = () => useContext(LanguageContext);

const readSaved = () => {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return LANDING_LANGUAGES.some((item) => item.code === saved) ? saved : 'en';
  } catch {
    return 'en';
  }
};

export function LandingLanguageProvider({ children }) {
  const [lang, setLangState] = useState(readSaved);
  const [translate, setTranslate] = useState(null);

  const setLang = useCallback((code) => {
    setLangState(code);
    try {
      window.localStorage.setItem(STORAGE_KEY, code);
    } catch {
      /* private mode: the choice lasts for this visit */
    }
  }, []);

  // English visitors never download the dictionary.
  useEffect(() => {
    if (lang === 'en' || translate) return undefined;
    let alive = true;
    import('./landingDictionary')
      .then((module) => {
        if (alive) setTranslate(() => module.default);
      })
      .catch(() => {
        /* offline: the page stays in English */
      });
    return () => {
      alive = false;
    };
  }, [lang, translate]);

  useEffect(() => {
    if (lang !== 'gu' || document.getElementById('landing-gujarati-font')) return;
    const link = document.createElement('link');
    link.id = 'landing-gujarati-font';
    link.rel = 'stylesheet';
    link.href = GUJARATI_FONT;
    document.head.appendChild(link);
  }, [lang]);

  useEffect(() => {
    document.documentElement.lang = lang;
    return () => {
      document.documentElement.lang = 'en';
    };
  }, [lang]);

  const value = useMemo(() => {
    const active = lang !== 'en' && translate;
    return {
      lang,
      setLang,
      ready: Boolean(active),
      t: active ? (text) => translate(String(text ?? ''), lang) : identity,
    };
  }, [lang, setLang, translate]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

/// Keeps everything under `rootRef` in the chosen language, including content
/// React adds or changes later.
export function useTranslatedDom(rootRef) {
  const { t, ready } = useLandingLanguage();

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !ready) return undefined;

    // What each node said in English and what we put there. If the node no
    // longer says what we put, React has written new English text into it.
    const texts = new Map();
    const attributes = new Map();

    const translateText = (node) => {
      const parent = node.parentElement;
      if (!parent || parent.closest(SKIP)) return;
      const current = node.nodeValue;
      const known = texts.get(node);
      if (known && known.out === current) return;
      const out = t(current);
      if (out === current) {
        texts.delete(node);
        return;
      }
      // An option without a value submits its text, which must stay English.
      if (parent.tagName === 'OPTION' && !parent.hasAttribute('value')) {
        parent.setAttribute('value', current.trim());
      }
      texts.set(node, { source: current, out });
      node.nodeValue = out;
    };

    const translateAttributes = (element) => {
      if (element.closest('[data-no-translate]')) return;
      ATTRIBUTES.forEach((name) => {
        const current = element.getAttribute(name);
        if (!current) return;
        const known = attributes.get(element)?.[name];
        if (known && known.out === current) return;
        const out = t(current);
        if (out === current) return;
        attributes.set(element, { ...attributes.get(element), [name]: { source: current, out } });
        element.setAttribute(name, out);
      });
    };

    const translateTree = (node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        translateText(node);
        return;
      }
      if (node.nodeType !== Node.ELEMENT_NODE) return;
      translateAttributes(node);
      node.querySelectorAll('[placeholder], [aria-label], [title]').forEach(translateAttributes);
      const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
      const found = [];
      while (walker.nextNode()) found.push(walker.currentNode);
      found.forEach(translateText);
    };

    const forget = (node) => {
      texts.delete(node);
      attributes.delete(node);
      node.childNodes.forEach(forget);
    };

    const observer = new MutationObserver((records) => {
      records.forEach((record) => {
        if (record.type === 'characterData') translateText(record.target);
        else if (record.type === 'attributes') translateAttributes(record.target);
        else {
          record.removedNodes.forEach((node) => {
            if (!node.isConnected) forget(node);
          });
          record.addedNodes.forEach(translateTree);
        }
      });
    });

    translateTree(root);
    observer.observe(root, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ATTRIBUTES,
    });

    return () => {
      observer.disconnect();
      texts.forEach(({ source, out }, node) => {
        if (node.nodeValue === out) node.nodeValue = source;
      });
      attributes.forEach((names, element) => {
        Object.entries(names).forEach(([name, { source, out }]) => {
          if (element.getAttribute(name) === out) element.setAttribute(name, source);
        });
      });
    };
  }, [rootRef, t, ready]);
}

export function LanguageSwitcher() {
  const { lang, setLang } = useLandingLanguage();

  return (
    <label className="lang-switch" data-no-translate>
      <Globe size={15} aria-hidden="true" />
      <select value={lang} onChange={(event) => setLang(event.target.value)} aria-label="Language / भाषा / ભાષા">
        {LANDING_LANGUAGES.map((item) => (
          <option key={item.code} value={item.code}>
            {item.label}
          </option>
        ))}
      </select>
    </label>
  );
}
