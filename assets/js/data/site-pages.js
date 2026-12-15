// The site editor uses fixed selectors. Firebase stores text, never HTML or selectors.
export const SITE_PAGES = {
  index: ["Home", {
    hero: ["Hero heading", ".hero h1"], programs: ["Programs introduction", "#programs .sub"],
    how: ["Learning steps introduction", "#how .sub"], adventure: ["Adventure heading", ".home-adventure h2"],
    journey: ["Journey message", ".journey-message"], brew: ["Closing message", ".brew-pull"]
  }],
  programs: ["Learning Programs", {
    title: ["Heading", ".page-heading h1"], intro: ["Introduction", ".page-heading p"]
  }],
  "how-it-works": ["How It Works", {
    title: ["Heading", ".page-heading h1"], intro: ["Introduction", ".page-heading p"],
    sample: ["Sample lesson introduction", ".hiw-try-head p"], faq: ["FAQ heading", "#faqTitle"],
    closing: ["Closing message", ".page-panel p"]
  }],
  about: ["About Us", {
    title: ["Heading", "#about-title"], vision: ["Vision", ".vision-card p"], mission: ["Mission", ".mission-card p"],
    beliefs: ["What we believe", ".belief-copy p:first-of-type"], quote: ["Quote", ".about-quote blockquote"]
  }],
  blog: ["Blog", {
    title: ["Heading", ".page-heading h1"], intro: ["Introduction", ".page-heading p"],
    closing: ["Closing message", ".page-panel p"]
  }],
  contact: ["Contact", {
    title: ["Heading", ".page-heading h1"], intro: ["Introduction", ".page-heading p"],
    contactTitle: ["Contact box heading", ".contact-note h2"], contactText: ["Contact details", ".contact-note p"]
  }],
  team: ["Our Team", {
    title: ["Heading", ".team-heading h1"], intro: ["Introduction", ".team-heading p:last-of-type"]
  }],
  "join-team": ["Join the Team", {
    title: ["Heading", ".hiring-hero h1"], intro: ["Introduction", ".hiring-hero h1 + p"],
    status: ["Hiring status", ".hiring-status"], coffee: ["Contact introduction", ".coffee-copy h2 + p"]
  }],
  privacy: ["Privacy Policy", {
    title: ["Heading", ".page-heading h1"], date: ["Last updated", ".legal-updated"],
    information: ["Information we use", ".legal-content section:nth-of-type(1) p"],
    storage: ["Storage", ".legal-content section:nth-of-type(2) p"],
    analytics: ["Analytics", ".legal-content section:nth-of-type(3) p"],
    choices: ["Your choices", ".legal-content section:nth-of-type(5) p"],
    changes: ["Changes", ".legal-content section:nth-of-type(6) p"]
  }],
  terms: ["Terms of Use", {
    title: ["Heading", ".page-heading h1"], date: ["Last updated", ".legal-updated"],
    usage: ["Using Semicolon", ".legal-content section:nth-of-type(1) p"],
    accounts: ["Accounts", ".legal-content section:nth-of-type(2) p"],
    learning: ["Learning content", ".legal-content section:nth-of-type(3) p"],
    acceptable: ["Acceptable use", ".legal-content section:nth-of-type(4) p"],
    changes: ["Changes and availability", ".legal-content section:nth-of-type(5) p"]
  }]
};
