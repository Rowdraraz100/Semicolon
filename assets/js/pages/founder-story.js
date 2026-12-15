const founders = {
  rowdraraz: {
    name: "Rowdraraz Paul",
    role: "Founder & CEO",
    heading: "Making room for every learner",
    paragraphs: [
      "I helped start Semicolon because learning should feel open to everyone, whatever their background or starting point. Too often, a new subject can feel intimidating before someone even gets the chance to try.",
      "Semicolon's aim is to make that first step welcoming: clear lessons, playful practice, and a path that helps learners grow from curiosity into confidence."
    ]
  },
  mueid: {
    name: "Md. Mueid Shahriar",
    role: "Co-Founder & CTO",
    heading: "Using technology to make learning click",
    paragraphs: [
      "I joined in building Semicolon with a focus on making learning tools feel useful, simple, and enjoyable. Technology can do more than deliver information; it can help people experiment, get unstuck, and see their progress.",
      "Our goal is to turn complex topics into approachable experiences, with hands-on activities that let learners try ideas for themselves."
    ]
  },
  jubayed: {
    name: "HM Jubayed",
    role: "Co-Founder & COO",
    heading: "Helping good learning grow into a habit",
    paragraphs: [
      "I helped build Semicolon around a practical idea: small, steady learning steps can open up big opportunities. Learners need an experience that is encouraging enough to return to and clear enough to keep moving forward.",
      "We want to make it easier to begin, practise regularly, and bring what you learn into real life—one achievable step at a time."
    ]
  }
};
const founder = founders[new URLSearchParams(location.search).get("person")];
if (founder) {
  document.title = `Why Semicolon? — ${founder.name}`;
  document.querySelector("#storyName").textContent = founder.heading;
  document.querySelector("#storyRole").textContent = founder.role;
  const copy = document.querySelector(".story-copy");
  copy.replaceChildren();
  const heading = document.createElement("h2");
  heading.textContent = founder.heading;
  copy.append(heading);
  founder.paragraphs.forEach((text) => {
    const paragraph = document.createElement("p");
    paragraph.textContent = text;
    copy.append(paragraph);
  });
  document.querySelector("#storySignature").textContent = `— ${founder.name}`;
} else {
  document.querySelector("#storyRole").textContent = "Our mission";
  document.querySelector("#storySignature").remove();
}
