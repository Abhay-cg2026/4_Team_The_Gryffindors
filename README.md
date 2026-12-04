# 🚌 HUMSAFAR
### Har Safar Aasaan — Public Transport Route & Transfer Advisor

**Plan smarter journeys. Compare bus routes. Make safer transfers.**

</div>

---

## 👥 Team Members

This project is developed by **Team The Gryffindors**, consisting of:

1. **Amit Kumar**
2. **Abhay Singh**
3. **Adarsh Anand**
4. **Shrusti Parmar**

---

## 📌 About the Project

**Humsafar** is a public transport route and transfer advisor designed to help people understand and compare bus journeys. Instead of choosing a bus route only by its travel time, users can compare different journey options based on estimated duration, fare, number of transfers, and transfer safety.

The project provides a guided journey-planning experience with route recommendations, transfer-gap analysis, a visual journey timeline, and a place to save routes for later.

The prototype includes sample public-transport information for Indian city corridors, with a particular demonstration focus on **Ahmedabad BRTS and AMTS**.

> **Note:** This is a frontend demonstration project. Route information, bus timings, fares, and bus numbers are predefined sample data stored in JavaScript. The application does not currently fetch live bus locations, real-time arrivals, or official transport schedules from an external API.

---

## 🎯 Problem We Are Addressing

People using public transport may find it difficult to decide:

- Which bus route is suitable for their destination?
- Is a direct bus better, or is a route with a transfer faster?
- How much time will they have to change buses?
- Is the transfer connection comfortable, tight, or risky?
- What are the available alternatives if a connection is not suitable?

Humsafar brings these details together in one interface so users can make a more informed journey choice.

---

## 🔄 Overall Application Flow

The application follows this journey-planning flow:

```text
            START
              |
              v
       Open Humsafar Home
              |
              v
    Enter Starting Location
       and Destination
              |
              v
       Select Bus Preference
              |
              v
        Find Available Routes
              |
              v
      View Route Alternatives
              |
              v
   Compare Time, Fare and Transfers
              |
              v
       Check Transfer Safety
              |
              v
       Open Journey Timeline
              |
        +-----+------+
        |            |
        v            v
   Save the Route   Use "I'm Lost"
        |            |
        v            v
   Saved Routes   Recovery Guidance
        |            |
        +-----+------+
              |
              v
             END
```

### Step-by-step explanation

1. **Home:** The user opens Humsafar and enters an origin and destination. They can also select a bus preference or use suggested Ahmedabad journeys.
2. **Route Planner:** The application searches its predefined route data and displays the available route alternatives for the selected journey.
3. **Route Comparison:** The user can compare options using estimated duration, fare, number of transfers, and safety information. The application highlights different options such as the best overall, fastest, fewest-transfer, and safest route.
4. **Transfer Analysis:** For routes involving a bus change, Humsafar calculates the available transfer gap and compares it with the required transfer time. It displays a Safe, Tight, or Risky status.
5. **Journey Timeline:** The selected route is presented as a step-by-step journey with stops and landmarks. The page also includes an **“I'm Lost” recovery mode** to help a user identify a stop or nearby landmark and view recovery guidance.
6. **Saved Routes:** Users can save a journey and revisit it later, including reopening its timeline.
7. **Guide & FAQ:** Users can learn about bus categories, transfer rules, the scoring approach, and application limitations.

---

## ✨ Main Features

### 1. Journey Search
- Enter a starting location and destination.
- Get suggestions for available stops.
- Swap origin and destination.
- Choose between available bus preferences.
- Use quick journey suggestions for selected Ahmedabad corridors.

### 2. Route Planner
- Displays available route alternatives.
- Shows estimated journey duration and fare.
- Highlights a recommended route.
- Provides route summary information.
- Supports filtering by bus category.

### 3. Route Comparison
- Compare different route alternatives.
- Identify the best overall recommendation.
- Find the fastest route.
- Find the route with the fewest transfers.
- Identify the safest transfer option.
- Review route details in a comparison view.

### 4. Smart Transfer Safety Analysis
Humsafar evaluates the time available when changing buses.

It uses three transfer-status categories:

| Status | Meaning |
|---|---|
| 🟢 Safe | Sufficient time is available for the transfer. |
| 🟡 Tight | The available time is close to the required transfer time. |
| 🔴 Risky | The available time is below the required minimum. |

The transfer calculation can also consider the user's walking pace. A simulated delay control helps demonstrate how a delay may affect a connection.

### 5. Visual Journey Timeline
- Shows the selected journey step by step.
- Displays stops and associated landmarks.
- Provides a visual overview of the route.
- Includes an “I'm Lost” recovery mode.
- Allows users to save a route from the timeline.

### 6. Saved Journeys
- Save routes for later reference.
- Reopen a saved route's timeline.
- View saved-route statistics.
- Review transfer safety information for saved journeys.

### 7. Login and Sign-up Interface
- Provides login and registration screens.
- Supports a frontend account/session demonstration.
- Stores relevant application data in the browser.

### 8. User Experience
- Responsive layouts for different screen sizes.
- Day and night theme options.
- English, Hindi, and Gujarati interface text support.
- Interactive navigation, forms, cards, and controls.
- Guide and FAQ section for understanding the application.

---

## 🧠 How Transfer Safety Works

The application compares the **available transfer gap** with the **required minimum transfer time**.

In simple terms:

```text
Available Transfer Gap
          |
          v
Compare with Required Transfer Time
          |
     +----+----+
     |    |    |
     v    v    v
   Safe  Tight Risky
```

The project's guide describes the scoring rules as:

- **Safe transfer:** 0 penalty points.
- **Tight transfer:** +20 penalty points.
- **Risky transfer:** +120 penalty points and a warning.

The route recommendation uses this scoring approach along with journey information. Therefore, the route with the fewest minutes is not automatically the best route. A slightly longer route with a safer connection may be a better choice.

---


---





## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| **HTML5** | Creates the structure of the pages, forms, navigation, route cards, and content sections. |
| **CSS3** | Handles layouts, colors, responsive design, themes, animations, transitions, and visual styling. |
| **JavaScript (Vanilla JS)** | Implements route search, filtering, calculations, transfer evaluation, dynamic content, and interactive features. |
| **DOM Manipulation** | Updates route cards, comparison results, timeline steps, saved journeys, and other page content dynamically. |
| **Browser LocalStorage** | Stores browser-side information such as saved journeys, preferences, and demonstration account/session data. |
| **Vite** | Provides the development server and build tooling used by the project setup. |
| **Git & GitHub** | Used for source-code management and team collaboration. |

### Important implementation note

The main Humsafar experience is implemented using **HTML, CSS, and Vanilla JavaScript** across separate page folders and shared JavaScript files. The uploaded project also contains a Vite/React/TypeScript starter setup, but the `src/App.tsx` file is currently an empty placeholder; the main route-planning experience is not implemented in that React component.

---

## 🗂️ Project Structure

```text
HUMSAFAR/
│
├── index.html
├── home.html
├── landing.css
├── landing.js
├── auth.html
├── auth.css
│
├── auth/
│   ├── login.html
│   ├── signup.html
│   └── auth.css
│
├── routes/
│   ├── index.html
│   ├── routes.css
│   └── routes.js
│
├── comparison/
│   ├── index.html
│   ├── comparison.css
│   └── comparison.js
│
├── transfer/
│   ├── index.html
│   ├── transfer.css
│   └── transfer.js
│
├── timeline/
│   ├── index.html
│   ├── timeline.css
│   └── timeline.js
│
├── history/
│   ├── index.html
│   ├── history.css
│   └── history.js
│
├── info/
│   ├── index.html
│   ├── info.css
│   └── info.js
│
├── shared/
│   ├── data.js
│   ├── shared.js
│   └── shared.css
│
├── src/
│   └── assets/
│       └── images/

```

### What are the important folders?

- **`shared/`** — Predefined sample transport data, shared functions, and common styles.
- **`routes/`** — Route discovery and route recommendation.
- **`comparison/`** — Side-by-side route comparison.
- **`transfer/`** — Transfer-gap and safety analysis.
- **`timeline/`** — Visual journey steps and recovery mode.
- **`history/`** — Saved journeys and related statistics.
- **`info/`** — Guide, transfer rules, and frequently asked questions.
- **`auth/`** — Login and sign-up interfaces.
- **`src/assets/images/`** — Images used by the application.

The project archive also includes a Vite/React/TypeScript starter setup. The main Humsafar pages and journey-planning logic are implemented in the separate HTML/CSS/JavaScript files; `src/App.tsx` is an empty placeholder in this version.

---

## 🌐 Why Doesn't the Project Use a Live Transport API?

Humsafar is currently a frontend prototype built for demonstrating the route-planning concept and its transfer-safety logic.

The project uses predefined sample data stored locally in JavaScript. This allows the team to demonstrate the complete user flow without depending on an external transport service.

A production-ready version could connect to official transport APIs or other verified data sources to obtain live routes, schedules, vehicle locations, and arrival estimates. Such integration would also require appropriate backend or secure service infrastructure where needed.

**We clearly distinguish estimated sample information from real-time transport information.**

---

## 🚀 Running the Project Locally

### Option 1: Open in a browser

1. Download or clone the repository.
2. Open the project folder.
3. Open `index.html` or the configured home page using a local development server.

Using the VS Code **Live Server** extension is one simple option.



## 🔮 Future Improvements

Some possible improvements for a future version are:

- Integration with official public transport APIs.
- Real-time bus locations and arrival estimates.
- More verified routes and stops across Indian cities.
- Map-based navigation and stop visualization.
- Backend services and secure user authentication.
- Cloud-based synchronization of saved journeys.
- More accurate transfer-time estimates using real walking distances and station layouts.
- Accessibility improvements for senior citizens and people with disabilities.

---

## 🤝 Teamwork

Humsafar was created collaboratively by four team members:

| Team Member | |
|---|---|
| Abhay Singh | Team Leader |
| Amit Kumar | Team Member |
| Adarsh Anand | Team Member |
| Shrusti Parmar | Team Member |

Each member contributed to bringing the project concept and application experience together.

---

## ❤️ Our Goal

Our goal with **Humsafar — Har Safar Aasaan** is to make public transport journeys easier to understand and plan.

We believe that a useful route recommendation should not only tell a passenger **which bus to take**, but should also help them understand **how long the journey may take, where they need to change buses, and whether that connection is comfortable or risky**.

**Plan smart. Travel safe. Har Safar Aasaan! 🚌**

---

<div align="center">

### Made with ❤️ by Team The Gryffindors

**Amit Kumar · Abhay Singh · Adarsh Anand · Shrusti Parmar**

</div>
