import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { RefreshCw, Copy, Share2, Quote as QuoteIcon } from "lucide-react";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const FALLBACK_QUOTES = [
  { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
  { text: "Stay hungry. Stay foolish.", author: "Steve Jobs" },
  { text: "Simplicity is the ultimate sophistication.", author: "Leonardo da Vinci" },

  { text: "In the middle of difficulty lies opportunity.", author: "Albert Einstein" },
  { text: "Life is what happens when you're busy making other plans.", author: "John Lennon" },
  { text: "Be the change that you wish to see in the world.", author: "Mahatma Gandhi" },
  { text: "The future belongs to those who believe in the beauty of their dreams.", author: "Eleanor Roosevelt" },
  { text: "It does not matter how slowly you go as long as you do not stop.", author: "Confucius" },

  { text: "Everything you can imagine is real.", author: "Pablo Picasso" },
  { text: "What we think, we become.", author: "Buddha" },
  { text: "The unexamined life is not worth living.", author: "Socrates" },
  { text: "Do what you can, with what you have, where you are.", author: "Theodore Roosevelt" },
  { text: "Happiness depends upon ourselves.", author: "Aristotle" },

  { text: "You miss 100% of the shots you don’t take.", author: "Wayne Gretzky" },
  { text: "Whether you think you can or you think you can’t, you’re right.", author: "Henry Ford" },
  { text: "The best revenge is massive success.", author: "Frank Sinatra" },
  { text: "Dream big and dare to fail.", author: "Norman Vaughan" },

  { text: "It always seems impossible until it’s done.", author: "Nelson Mandela" },
  { text: "Act as if what you do makes a difference. It does.", author: "William James" },
  { text: "Turn your wounds into wisdom.", author: "Oprah Winfrey" }
];

export default function QuoteGenerator() {
  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fetching, setFetching] = useState(false);
  const [counter, setCounter] = useState(0);

const fetchQuote = async (excludeText) => {
  try {
    const { data } = await axios.get(`${API}/quotes/random`, {
      params: excludeText ? { exclude: excludeText } : {},
      headers: {
        "Cache-Control": "no-cache",
      },
    });

    setQuote(data);
  } catch (err) {
    console.error(err);
  }
};
  useEffect(() => { fetchQuote(); }, [fetchQuote]);

  const handleNewQuote = () => {
    if (fetching) return;
    fetchQuote(quote?.text);
  };

  const handleCopy = async () => {
    if (!quote) return;
    try {
      await navigator.clipboard.writeText(`"${quote.text}" — ${quote.author}`);
      toast.success("Copied to clipboard");
    } catch {
      toast.error("Copy failed");
    }
  };

  const handleShare = async () => {
    if (!quote) return;
    const shareData = {
      title: "A quote for you",
      text: `"${quote.text}" — ${quote.author}`,
      url: typeof window !== "undefined" ? window.location.href : "",
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(`${shareData.text}\n${shareData.url}`);
        toast.success("Share text copied");
      }
    } catch (e) {
      if (e?.name !== "AbortError") toast.error("Share failed");
    }
  };

  const indexLabel = String(counter).padStart(3, "0");

  return (
    <div className="relative min-h-screen w-full overflow-hidden" style={{ backgroundColor: "#F9F9F8" }}>
      <div className="grain-overlay fixed inset-0 w-full h-full pointer-events-none z-0" aria-hidden="true" />

      <header className="relative z-10 flex items-center justify-between px-6 sm:px-12 lg:px-24 pt-8 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 bg-[#FF331F]" />
          <span className="font-mono-ui text-xs tracking-[0.25em] uppercase text-[#0A0A0A]">Daily / Wisdom</span>
        </div>
        <div className="font-mono-ui text-xs tracking-[0.25em] uppercase text-[#5C5C5C] hidden sm:block">
          Vol. 01 — Random Quotes
        </div>
      </header>

      <div className="relative z-10 mx-6 sm:mx-12 lg:mx-24 border-t border-[#E5E5E5]" />

      <main
        className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-8 px-6 sm:px-12 lg:px-24 pt-12 md:pt-16 lg:pt-20 pb-16"
        style={{ minHeight: "calc(100vh - 110px)" }}
        data-testid="quote-container"
      >
        <section className="col-span-1 md:col-span-8 lg:col-span-9 flex flex-col justify-center">
          <div className="flex items-center gap-4 mb-10 md:mb-14">
            <span className="font-mono-ui text-xs tracking-[0.3em] uppercase text-[#5C5C5C]">№ {indexLabel}</span>
            <span className="h-px flex-1 max-w-[120px] bg-[#0A0A0A]" />
            <span className="font-mono-ui text-xs tracking-[0.3em] uppercase text-[#5C5C5C]">
              {fetching ? (<>Loading<span className="cursor-blink">_</span></>) : "Excerpt"}
            </span>
          </div>

          <QuoteIcon className="text-[#FF331F] mb-6" size={48} strokeWidth={1.25} aria-hidden="true" />

          {loading ? (
            <div className="font-mono-ui text-sm tracking-[0.25em] uppercase text-[#5C5C5C]">
              Loading<span className="cursor-blink">_</span>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={`${quote?.text}-${counter}`}
                initial={{ opacity: 0, y: 16, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -10, filter: "blur(4px)" }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              >
                <blockquote
                  data-testid="quote-text"
                  className="font-serif-display text-[2.4rem] leading-[1.05] sm:text-5xl lg:text-[5.25rem] lg:leading-[1.02] text-[#0A0A0A] tracking-tight"
                >
                  <span className="text-[#FF331F]">“</span>{quote?.text}<span className="text-[#FF331F]">”</span>
                </blockquote>

                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.18, duration: 0.5 }}
                  className="mt-10 md:mt-12 flex items-center gap-4"
                >
                  <span className="h-px w-10 bg-[#0A0A0A]" />
                  <span
                    data-testid="author-name"
                    className="font-mono-ui text-xs sm:text-sm tracking-[0.3em] uppercase text-[#0A0A0A]"
                  >
                    {quote?.author}
                  </span>
                </motion.div>
              </motion.div>
            </AnimatePresence>
          )}
        </section>

        <aside className="col-span-1 md:col-span-4 lg:col-span-3 flex flex-col justify-between md:justify-end gap-10">
          <div className="hidden md:block">
            <div className="border-t border-[#0A0A0A] pt-4">
              <div className="font-mono-ui text-[10px] tracking-[0.3em] uppercase text-[#5C5C5C] mb-2">Specimen</div>
              <div className="font-serif-display text-7xl text-[#0A0A0A] leading-none italic">Aa</div>
              <div className="font-mono-ui text-[10px] tracking-[0.3em] uppercase text-[#5C5C5C] mt-2">Cormorant — Italic</div>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <button
              data-testid="new-quote-button"
              onClick={handleNewQuote}
              disabled={fetching}
              className="group relative inline-flex items-center justify-between gap-3 px-6 py-5 bg-[#0A0A0A] text-white border border-[#0A0A0A] font-mono-ui text-xs tracking-[0.25em] uppercase transition-all duration-200 hover:-translate-y-0.5 hover:translate-x-0.5 hover:shadow-[-4px_4px_0px_#FF331F] disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-[#FF331F] focus:ring-offset-2 focus:ring-offset-[#F9F9F8]"
            >
              <span>New Quote</span>
              <RefreshCw
                size={16}
                strokeWidth={1.5}
                className={`transition-transform duration-500 ${fetching ? "animate-spin" : "group-hover:rotate-180"}`}
              />
            </button>

            <div className="grid grid-cols-2 gap-3">
              <button
                data-testid="copy-quote-button"
                onClick={handleCopy}
                disabled={!quote}
                aria-label="Copy quote"
                className="group flex items-center justify-center gap-2 px-4 py-4 border border-[#0A0A0A] bg-transparent text-[#0A0A0A] font-mono-ui text-[10px] tracking-[0.25em] uppercase hover:bg-[#0A0A0A] hover:text-white transition-colors duration-200 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-[#FF331F] focus:ring-offset-2 focus:ring-offset-[#F9F9F8]"
              >
                <Copy size={14} strokeWidth={1.5} />
                <span>Copy</span>
              </button>
              <button
                data-testid="share-quote-button"
                onClick={handleShare}
                disabled={!quote}
                aria-label="Share quote"
                className="group flex items-center justify-center gap-2 px-4 py-4 border border-[#0A0A0A] bg-transparent text-[#0A0A0A] font-mono-ui text-[10px] tracking-[0.25em] uppercase hover:bg-[#0A0A0A] hover:text-white transition-colors duration-200 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-[#FF331F] focus:ring-offset-2 focus:ring-offset-[#F9F9F8]"
              >
                <Share2 size={14} strokeWidth={1.5} />
                <span>Share</span>
              </button>
            </div>

            <div className="pt-4 border-t border-[#E5E5E5]">
              <p className="font-mono-ui text-[10px] tracking-[0.25em] uppercase text-[#5C5C5C] leading-relaxed">
                Press <span className="text-[#0A0A0A]">N</span> for next quote
              </p>
            </div>
          </div>
        </aside>
      </main>

      <footer className="relative z-10 px-6 sm:px-12 lg:px-24 pb-8">
        <div className="border-t border-[#E5E5E5] pt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <span className="font-mono-ui text-[10px] tracking-[0.25em] uppercase text-[#5C5C5C]">
            Edition / 2026 — A study in stillness
          </span>
          <span className="font-mono-ui text-[10px] tracking-[0.25em] uppercase text-[#5C5C5C]">
            Quote {indexLabel} · Curated archive
          </span>
        </div>
      </footer>

      <KeyboardShortcut onTrigger={handleNewQuote} />
    </div>
  );
}

function KeyboardShortcut({ onTrigger }) {
  useEffect(() => {
    const handler = (e) => {
      if (e.target && ["INPUT", "TEXTAREA"].includes(e.target.tagName)) return;
      if (e.key === "n" || e.key === "N" || e.code === "Space") {
        e.preventDefault();
        onTrigger();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onTrigger]);
  return null;
}