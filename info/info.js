/* ==========================================================================
   Humsafar — Consolidated Guide, Formula & FAQ Logic (info/index.html)
   ========================================================================== */

document.addEventListener("DOMContentLoaded", function () {
  const classesGrid = document.getElementById("bus-classes-grid");
  const formulaMount = document.getElementById("formula-describe-mount");
  const faqMount = document.getElementById("faq-accordion");

  if (classesGrid) {
    const classes = [
      {
        tag: "Category 01",
        name: "AC Express",
        buffer: "Buffer: 8–12 min",
        detail: "Air-conditioned dedicated-lane and city services (Ahmedabad Janmarg BRTS, AMTS AC, BEST AC, BMTC Vajra, Shivneri, Volvo Express) running on major corridors with designated bays."
      },
      {
        tag: "Category 02",
        name: "Express Bus",
        buffer: "Buffer: 10–12 min",
        detail: "Limited-stop rapid arterial buses connecting major junctions. Fast leg times, though transfers may involve crossing footbridges or traffic signals."
      },
      {
        tag: "Category 03",
        name: "Direct Coach",
        buffer: "Buffer: 0 min (Direct)",
        detail: "End-to-end single-bus services with zero transfers. Eliminates missed-connection risk, though total duration may be longer due to all-stop routing."
      }
    ];

    classesGrid.innerHTML = "";
    for (let i = 0; i < classes.length; i++) {
      const c = classes[i];
      const card = document.createElement("article");
      card.className = "card";

      const tag = document.createElement("p");
      tag.className = "info-kicker";
      tag.textContent = c.tag;

      const title = document.createElement("h3");
      title.className = "section-heading";
      title.textContent = c.name;

      const meta = document.createElement("div");
      meta.className = "meta-line";
      meta.style.marginBottom = "1rem";
      meta.textContent = c.buffer;

      card.appendChild(tag);
      card.appendChild(title);
      card.appendChild(meta);
      card.appendChild(createDescribeBlock("Describe Category", c.detail));
      classesGrid.appendChild(card);
    }
  }

  if (formulaMount) {
    formulaMount.innerHTML = "";
    formulaMount.appendChild(
      createDescribeBlock(
        "Describe Scoring & Transfer Rules",
        "Lower score wins. Risky transfers (available gap below terminal minimum) add +120 penalty points and trigger a warning; Tight transfers (0–4 min spare) add +20 points; Safe transfers add 0 points. Your walking pace in Profile & Settings adjusts the required minimum time."
      )
    );
  }

  if (faqMount) {
    const faqs = [
      {
        q: "Why does Humsafar sometimes recommend a 1-transfer route instead of a 0-transfer direct bus?",
        a: "A direct bus often takes a longer all-stop loop through city traffic. When a 1-transfer route finishes significantly earlier AND provides a Safe transfer window, our scoring formula ranks it higher."
      },
      {
        q: "What triggers the 'Warning: This transfer is too tight' message?",
        a: "Whenever the available gap between your first bus arriving and connecting bus departing is below the required minimum transfer time (adjusted by your Profile walking pace), Humsafar marks it Risky and suggests a safer alternative."
      },
      {
        q: "How does 'I'm Lost' recovery mode help first-time visitors?",
        a: "Inside the Timeline page, open 'I'm Lost — Recovery Mode', pick the stop or nearby landmark you currently see, and Humsafar tells you where you are along the corridor and which connecting or direct bus gets you back on track."
      },
      {
        q: "Are my saved routes kept if I log out?",
        a: "Yes. Logging out clears only your active session and redirects to the login page while keeping your saved routes and search history safely stored in your browser."
      },
      {
        q: "Are the bus schedules and arrival times live?",
        a: "No. All routes, timetables, fares, and bus numbers are predefined sample data stored locally in JavaScript for educational demonstration."
      },
      {
        q: "Where are my account, saved journeys, and Day/Night preferences stored?",
        a: "Everything stays inside your browser's LocalStorage on this device and is never sent to an external server."
      }
    ];

    faqMount.innerHTML = "";
    for (let f = 0; f < faqs.length; f++) {
      const item = document.createElement("article");
      item.className = "faq-item" + (f === 0 ? " is-open" : "");

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "faq-question";
      btn.setAttribute("aria-expanded", f === 0 ? "true" : "false");

      const qSpan = document.createElement("span");
      qSpan.textContent = faqs[f].q;
      const plusSpan = document.createElement("span");
      plusSpan.textContent = f === 0 ? "−" : "+";

      btn.appendChild(qSpan);
      btn.appendChild(plusSpan);

      const ans = document.createElement("div");
      ans.className = "faq-answer";
      ans.textContent = faqs[f].a;

      btn.addEventListener("click", function () {
        const open = item.classList.toggle("is-open");
        btn.setAttribute("aria-expanded", open ? "true" : "false");
        plusSpan.textContent = open ? "−" : "+";
      });

      item.appendChild(btn);
      item.appendChild(ans);
      faqMount.appendChild(item);
    }
  }
});
