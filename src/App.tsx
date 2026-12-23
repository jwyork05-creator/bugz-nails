import { useEffect, useRef, useState } from "react";

type Collection = {
  number: string;
  name: string;
  mood: string;
  category: string;
  photo: string;
  alt: string;
};

const collections: Collection[] = [
  {
    number: "01",
    name: "Veil Theory",
    mood: "lace / pearl / sheer",
    category: "Soft",
    photo: "veil-theory-studio",
    alt: "Five glossy violet press-ons with black lace motifs and tiny studs on pale mesh",
  },
  {
    number: "02",
    name: "Feedback Angel",
    mood: "chrome / wire / aura",
    category: "Noise",
    photo: "feedback-angel-studio",
    alt: "Five blue-silver glitter press-ons with raised chrome lines on black lace",
  },
  {
    number: "03",
    name: "Bruise Bloom",
    mood: "violet / ink / thorn",
    category: "Dark",
    photo: "bruise-bloom-studio",
    alt: "Five deep berry and charcoal press-ons with raised floral details on pale mesh",
  },
  {
    number: "04",
    name: "Pearl Static",
    mood: "opalescent / wet / light",
    category: "Soft",
    photo: "pearl-static-studio",
    alt: "Five milky pearl press-ons with raised clear droplets on black lace",
  },
  {
    number: "05",
    name: "Dead Letter",
    mood: "type / ribbon / graphite",
    category: "Dark",
    photo: "dead-letter-studio",
    alt: "Five parchment-colored press-ons with painted script and ribbon motifs on black lace",
  },
  {
    number: "06",
    name: "Milkglass",
    mood: "clear / silver / dream",
    category: "Noise",
    photo: "milkglass-studio",
    alt: "Five iridescent lilac press-ons with raised droplets on black lace",
  },
];

const archiveFilmstrip = [
  "Decorated violet and pink press-ons in a clear case with a holographic application kit",
  "Mint and peach press-ons with glossy red scrollwork on pale mesh",
  "Pink and black press-ons with a sculpted bunny, a spiral, and raised accents",
  "Rainbow tiger-stripe press-ons with a turquoise character accent nail",
  "Pink, red, and black press-ons with stars, stripes, and bows on pale mesh",
  "Multicolored press-ons with painted characters, rainbow stripes, and glitter on black lace",
  "Icy blue and silver press-ons with glitter and tiny cat illustrations on black lace",
];

function FilmstripFrame({ alt, number }: { alt: string; number: string }) {
  const [failed, setFailed] = useState(false);

  return (
    <li className="w-[clamp(8.5rem,22vw,13rem)] shrink-0 snap-start border border-[var(--line)] bg-[var(--pearl)] p-1.5">
      <div className="aspect-[3/4] bg-[var(--paper)]">
        {failed ? (
          <p className="grid h-full place-items-center px-2 text-center text-sm">Photo unavailable</p>
        ) : (
          <img
            className="size-full object-cover"
            src={`/images/archive/filmstrip-${number}.webp`}
            alt={alt}
            loading="lazy"
            decoding="async"
            onError={() => setFailed(true)}
          />
        )}
      </div>
      <p className="px-1 pt-1.5 text-xs tracking-widest text-[var(--bruise)]" aria-hidden="true">
        {number}
      </p>
    </li>
  );
}

function ArchiveFilmstrip() {
  const railRef = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    const syncEdges = () => {
      const start = rail.scrollLeft <= 1;
      const end = rail.scrollLeft >= rail.scrollWidth - rail.clientWidth - 1;
      setEdges((previous) => previous.start === start && previous.end === end ? previous : { start, end });
    };
    const observer = new ResizeObserver(syncEdges);
    observer.observe(rail);
    rail.addEventListener("scroll", syncEdges, { passive: true });
    syncEdges();
    return () => {
      observer.disconnect();
      rail.removeEventListener("scroll", syncEdges);
    };
  }, []);

  function move(direction: number) {
    const rail = railRef.current;
    const first = rail?.children.item(0);
    const second = rail?.children.item(1);
    if (!(first instanceof HTMLElement) || !(second instanceof HTMLElement)) return;
    rail?.scrollBy({ left: direction * (second.offsetLeft - first.offsetLeft) });
  }

  return (
    <section className="relative mx-auto mt-12 max-w-[76rem] border-t border-[var(--line)] pt-5 sm:mt-16" aria-labelledby="filmstrip-title">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs tracking-widest text-[var(--bruise)]">
            {String(archiveFilmstrip.length).padStart(2, "0")} FRAMES / STUDIO DETAILS
          </p>
          <h3 id="filmstrip-title" className="mt-1 font-['Italiana',serif] text-3xl">
            Archive filmstrip
          </h3>
        </div>
        <div className="flex gap-2">
          {[
            { label: "Previous photos", icon: "←", direction: -1, atEdge: edges.start },
            { label: "Next photos", icon: "→", direction: 1, atEdge: edges.end },
          ].map(({ label, icon, direction, atEdge }) => (
            <button
              key={label}
              type="button"
              aria-label={label}
              aria-controls="archive-filmstrip"
              aria-disabled={atEdge}
              onClick={() => { if (!atEdge) move(direction); }}
              className="grid size-11 place-items-center rounded-full border border-current bg-[var(--pearl)] text-lg hover:bg-[var(--lilac)] aria-disabled:bg-[var(--paper)] aria-disabled:text-[#554b5c] aria-disabled:cursor-default"
            >
              <span aria-hidden="true">{icon}</span>
            </button>
          ))}
        </div>
      </div>
      <ul
        id="archive-filmstrip"
        ref={railRef}
        role="list"
        aria-label="Additional nail photos"
        tabIndex={0}
        className="flex snap-x snap-mandatory gap-2 overflow-x-auto pb-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--bruise)] motion-safe:scroll-smooth sm:gap-3"
      >
        {archiveFilmstrip.map((alt, index) => (
          <FilmstripFrame key={alt} alt={alt} number={String(index + 1).padStart(2, "0")} />
        ))}
      </ul>
    </section>
  );
}

const shopifyStoreUrl = "https://bugznailz.myshopify.com";
// Set checkout to a Shopify cart permalink (/cart/VARIANT_ID:1) as a full HTTPS
// URL only when customers no longer need to choose options on the product page.
const shopifyProducts = {
  softStatic: { handle: "soft-static-set", checkout: "" },
  sweetDistortion: { handle: "sweet-distortion-set", checkout: "" },
  fullFeedback: { handle: "full-feedback-set", checkout: "" },
};

const pricingTiers = [
  {
    checkout: "softStatic",
    number: "01",
    name: "Soft Static",
    kicker: "Minimal / everyday",
    price: 18,
    featured: false,
    includes: [
      "10 custom-sized nails",
      "Simple designs with gel",
      "Chrome or aura finish",
      "Application kit included in all sets",
    ],
  },
  {
    checkout: "sweetDistortion",
    number: "02",
    name: "Sweet Distortion",
    kicker: "Detailed / signature",
    price: 28,
    featured: true,
    includes: [
      "Everything included in Soft Static as well as",
      "Intricate details & designs in gel",
      "Pearls charms sculpted gel rhinestones",
      "Application kit included in all sets",
    ],
  },
  {
    checkout: "fullFeedback",
    number: "03",
    name: "Full Feedback",
    kicker: "One-of-one / maximal",
    price: 44,
    featured: false,
    includes: [
      "Everything included in Soft Static & Sweet Distortion as well as",
      "Fully custom concept with priority design consultation",
      "Layered 3D embellishment",
      "Complex mixed-media artwork",
      "Application kit included in all sets",
    ],
  },
] satisfies {
  checkout: keyof typeof shopifyProducts;
  number: string;
  name: string;
  kicker: string;
  price: number;
  featured: boolean;
  includes: string[];
}[];

function Logo({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <svg aria-label="Bugz Nailz monogram" className="monogram" viewBox="0 0 72 72" role="img">
        <path d="M19 11v50M19 22c25-8 34 4 24 14 16 10 4 27-24 21" />
        <path d="M9 17 29 9M8 56l21 8" />
      </svg>
    );
  }

  return (
    <div className="wordmark" aria-label="Bugz Nailz">
      <span>Bugz</span>
      <small>Nailz</small>
    </div>
  );
}

function Star({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true">
      <path d="M50 1c1 35 14 48 49 49-35 1-48 14-49 49-1-35-14-48-49-49C36 49 49 36 50 1Z" />
    </svg>
  );
}

function CollectionPhoto({ item }: { item: Collection }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="nail-art">
      {failed ? (
        <p className="absolute inset-x-0 top-1/4 px-2 text-center text-sm">Photo unavailable</p>
      ) : (
        <img
          className="absolute inset-0 size-full object-cover object-[50%_65%]"
          src={`/images/archive/${item.photo}.webp`}
          alt={item.alt}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}

export default function App() {
  const [activeFilter, setActiveFilter] = useState("All");
  const [menuOpen, setMenuOpen] = useState(false);
  const filtered =
    activeFilter === "All"
      ? collections
      : collections.filter((item) => item.category === activeFilter);

  return (
    <main>
      <header className="site-header">
        <a href="#top" className="logo-link">
          <Logo />
        </a>
        <button
          className="menu-toggle"
          aria-expanded={menuOpen}
          aria-label="Toggle navigation"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? "close" : "menu"}
        </button>
        <nav className={`${menuOpen ? "open " : ""}min-[901px]:items-center`}>
          <a
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[var(--ink)] px-4 text-sm! text-[var(--pearl)] hover:bg-[var(--bruise)] after:hidden max-[900px]:self-start"
            href="#shop"
            onClick={() => setMenuOpen(false)}
          >
            Shop <span aria-hidden="true">↘</span>
          </a>
          <a href="#about" onClick={() => setMenuOpen(false)}>
            studio
          </a>
          <a href="#work" onClick={() => setMenuOpen(false)}>
            work
          </a>
          <a href="#pricing" onClick={() => setMenuOpen(false)}>
            pricing
          </a>
          <a href="#contact" onClick={() => setMenuOpen(false)}>
            inquire
          </a>
          <a href="#faq" onClick={() => setMenuOpen(false)}>
            faq
          </a>
        </nav>
        <p className="header-meta">press-on nails / made by hand</p>
      </header>

      <section className="hero" id="top">
        <div className="hero-scribble" aria-hidden="true">
          <svg viewBox="0 0 180 90">
            <path d="M4 66c28-60 23 28 52-21s22 53 55-18 15 76 65-16" />
            <path d="m127 61 23 13m-18-21 13 28" />
          </svg>
        </div>
        <span className="hero-stamp" aria-hidden="true">
          one of one / one of one
        </span>
        <span className="hero-cross" aria-hidden="true">
          ×
        </span>
        <div className="hero-copy">
          <p className="eyebrow">Independent nail artist · est. 2026</p>
          <h1>
            Soft noise,
            <br />
            <em>hard</em> gloss.
          </h1>
          <p className="hero-intro">
            Singularly curated press-on nailz - one of one custom sets and special release set drops
            for dreamers, romantics, and beautiful disasters.
          </p>
          <a className="text-link" href="#work">
            View the archive <span>↘</span>
          </a>
        </div>

        <div className="hero-image-wrap bg-[var(--ink)]">
          <div className="image-label top-label">set no. 00 / apparition</div>
          <img
            className="object-contain! filter-none!"
            src="/images/bugz-apparition-studio.webp"
            alt="Five milky white Apparition press-ons with silver tips, dark linework, and raised silver swirls on black lace"
            onError={({ currentTarget }) => {
              if (currentTarget.getAttribute("src") === "/images/bugz-apparition-studio.webp") {
                currentTarget.src = "/images/bugz-apparition.webp";
                currentTarget.alt = "Apparition nail concept with smoky lilac and pearls on satin";
              }
            }}
          />
          <div className="hero-sticker">
            <Star />
          </div>
        </div>

        <p className="vertical-note">pearl / violet / feedback / lace</p>
        <Star className="hero-star" />
      </section>

      <section className="marquee" aria-label="Brand statement">
        <div>
          WEARABLE OBJECTS FOR SOFT DAYS & LOUD NIGHTS
          <span>✦</span>
          WEARABLE OBJECTS FOR SOFT DAYS & LOUD NIGHTS
        </div>
      </section>

      <section className="manifesto" id="about">
        <div className="lace-panel" aria-hidden="true">
          <div className="lace-ring ring-one" />
          <div className="lace-ring ring-two" />
          <div className="lace-ring ring-three" />
          <Logo compact />
        </div>
        <div className="manifesto-copy">
          <p className="eyebrow">The studio / a small devotion</p>
          <blockquote>“Nails as tiny shrines to everything too tender to say out loud.”</blockquote>
          <div className="manifesto-columns">
            <p>
              Bugz Nailz is a micro-studio making intricate press-on nails through a lens of music,
              memory, and material play.
            </p>
            <p>
              Built slowly with gel, chrome, pearls, salvaged charms, and a little distortion.
              Custom sets and editorial commissions welcome.
            </p>
          </div>
          <div className="order-cta-wrap">
            <a className="order-cta" href="#contact">
              Start a custom order <span>↘</span>
            </a>
            <small>Inquire about sizing, pricing, and your design idea</small>
          </div>
        </div>
      </section>

      <section className="archive section-shell" id="work">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Selected archive / 2026</p>
            <h2>
              Made to be
              <br />
              <i>adored.</i>
            </h2>
          </div>
          <p className="section-note">
            Each set is sculpted, painted, and packaged upon order. No two are exactly the same,
            even when they&apos;re trying to be.
          </p>
        </div>

        <div className="filters" role="group" aria-label="Filter collections">
          {["All", "Soft", "Noise", "Dark"].map((filter) => (
            <button
              className={activeFilter === filter ? "active" : ""}
              type="button"
              aria-pressed={activeFilter === filter}
              key={filter}
              onClick={() => setActiveFilter(filter)}
            >
              {filter}
            </button>
          ))}
        </div>

        <div className="collection-grid">
          {filtered.map((item) => (
            <article className="collection-card" key={item.name}>
              <CollectionPhoto item={item} />
              <div className="card-caption">
                <span>{item.number}</span>
                <div>
                  <h3>{item.name}</h3>
                  <p>{item.mood}</p>
                </div>
                <span className="card-arrow">↗</span>
              </div>
            </article>
          ))}
        </div>
        <ArchiveFilmstrip />
      </section>

      <section className="pricing section-shell" id="pricing">
        <div className="pricing-heading">
          <div>
            <p className="eyebrow">Pricing menu / made to order</p>
            <h2>
              Pick your
              <br />
              <i>poison.</i>
            </h2>
          </div>
          <div className="pricing-note">
            <span>01 / A note on pricing</span>
            <p>
              Every set is handmade and priced by complexity. These are starting points—your final
              quote is confirmed before any work begins.
            </p>
          </div>
        </div>

        <div id="shop" tabIndex={-1} role="group" aria-label="Shop nail sets" className="price-grid scroll-mt-10">
          {pricingTiers.map((tier) => {
            const product = shopifyProducts[tier.checkout];
            const checkoutUrl = product.checkout.trim();
            const hasCheckout = checkoutUrl.startsWith("https://");
            const shopUrl = hasCheckout
              ? checkoutUrl
              : `${shopifyStoreUrl}/products/${product.handle}`;
            const action = hasCheckout ? "Buy" : "Shop";
            return (
              <article
                className={`price-card${tier.featured ? " featured-price" : ""}`}
                key={tier.checkout}
              >
                <span className="price-number">{tier.number}</span>
                <p className="price-kicker">{tier.kicker}</p>
                <h3>{tier.name}</h3>
                <p className="price">
                  from <strong>${tier.price}</strong>
                </p>
                <ul>
                  {tier.includes.map((item) => <li key={item}>{item}</li>)}
                </ul>
                <a
                  className="mt-5 inline-flex min-h-11 items-center gap-3 rounded-full border border-current bg-[var(--pearl)] px-4 py-2 text-sm text-[var(--ink)] hover:bg-[var(--lilac)] focus-visible:outline-offset-[-4px]"
                  href={shopUrl}
                  aria-label={`${action} ${tier.name} on Shopify`}
                >
                  {action} on Shopify <span aria-hidden="true">↗</span>
                </a>
              </article>
            );
          })}
        </div>

        <div className="price-footer">
          <p>Need a replacement nail? Singles begin at $8.</p>
          <a href="#contact">Request a custom quote ↘</a>
        </div>
      </section>

      <section className="contact" id="contact">
        <Star className="contact-star star-left" />
        <Star className="contact-star star-right" />
        <p className="eyebrow">Custom sets / commissions / collaboration</p>
        <h2>
          Want something
          <br />
          made <i>for you?</i>
        </h2>
        <a href="mailto:BugzNails.Shop@gmail.com">BugzNails.Shop@gmail.com</a>
        <p className="contact-fineprint">Replies within 2–3 studio days</p>
      </section>

      <section className="faq section-shell" id="faq">
        <div className="faq-heading">
          <p className="eyebrow">Frequently asked / before you order</p>
          <h2>
            Small things,
            <br />
            <i>answered.</i>
          </h2>
        </div>
        <div className="faq-list">
          <details open>
            <summary>
              <span>01</span>
              How do I know my nail size?
              <i>+</i>
            </summary>
            <p>
              Use a sizing kit for the most reliable fit, or measure the widest part of each natural
              nail in millimeters. Instructions are sent after your inquiry.
            </p>
          </details>
          <details>
            <summary>
              <span>02</span>
              How long do press-ons last?
              <i>+</i>
            </summary>
            <p>
              With nail glue and careful prep, most sets can last up to a month. Adhesive tabs are
              ideal for one-night wear and make removal especially gentle.
            </p>
          </details>
          <details>
            <summary>
              <span>03</span>
              Can I reuse my set?
              <i>+</i>
            </summary>
            <p>
              Yes. Remove them slowly, clean away leftover adhesive, and store them in their box.
              Properly cared-for sets can be worn many times.
            </p>
          </details>
          <details>
            <summary>
              <span>04</span>
              What is the turnaround time?
              <i>+</i>
            </summary>
            <p>
              Standard sets ship within one week after sizing and payment are confirmed. Complex
              custom work may need a little longer.
            </p>
          </details>
          <details>
            <summary>
              <span>05</span>
              Do you recreate reference photos?
              <i>+</i>
            </summary>
            <p>
              References are welcome for mood, color, and detail. Every set remains an original Bugz
              Nailz design rather than a direct copy of another artist&apos;s work.
            </p>
          </details>
          <details>
            <summary>
              <span>06</span>
              What comes with my order?
              <i>+</i>
            </summary>
            <p>
              Every set includes a storage box, nail glue, adhesive tabs, a mini file, cuticle
              stick, alcohol wipe, and application and removal instructions.
            </p>
          </details>
        </div>
      </section>

      <footer>
        <Logo />
        <p>Independent nail art studio · made slowly</p>
        <div>
          <a href="https://www.instagram.com/Bugz.Nailz/" aria-label="Bugz Nailz on Instagram">
            Instagram
          </a>
          <a href="#top">Top ↑</a>
        </div>
        <small>© 2026 Bugz Nailz</small>
      </footer>
    </main>
  );
}
