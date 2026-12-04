## 📋 PRD (Product Requirements Document)

This section summarizes the product requirements that guide the Humsafar prototype.

### 1. Product Overview

- **Product name:** Humsafar — Public Transport Route & Transfer Advisor
- **Product type:** Web-based public-transport journey-planning prototype
- **Primary purpose:** Help passengers compare journey alternatives and understand bus-transfer timing.
- **Primary platform:** Responsive web application
- **Current implementation:** HTML, CSS, Vanilla JavaScript, and browser LocalStorage, with Vite included in the project setup.

### 2. Problem Statement

Passengers may find it difficult to compare different public-transport journeys, especially when a journey requires changing buses. A route that appears faster may have a very short transfer window, increasing the chance of missing the connecting bus.

Humsafar addresses this problem by presenting journey alternatives together with estimated travel details and a clear transfer-safety indication.

### 3. Target Users

- **Daily commuters:** People who regularly use public transport.
- **Students:** People travelling between home, college, and common destinations.
- **Visitors:** People who may be unfamiliar with stops, routes, and transfer points.
- **Occasional public-transport users:** People who need help comparing available journey options.

### 4. Product Goals

1. Make route alternatives easier to understand.
2. Show journey time, fare, walking/waiting time, and transfer count together.
3. Warn users when a bus connection appears tight or risky.
4. Explain the selected journey in a step-by-step timeline.
5. Let users save useful routes for later reference.

### 5. Functional Requirements

| ID | Requirement | Expected behaviour |
|---|---|---|
| FR-01 | Enter journey details | The user can provide an origin and destination. |
| FR-02 | Search routes | The application checks the predefined route dataset for matching journeys. |
| FR-03 | Filter routes | The user can narrow results using the available transport preference/filter. |
| FR-04 | Recommend routes | The application evaluates matching options and identifies useful route choices. |
| FR-05 | Compare routes | The user can review journey duration, fare, transfers, and other available route details. |
| FR-06 | Evaluate transfers | The application compares available transfer time with required transfer time and labels the result Safe, Tight, or Risky. |
| FR-07 | Show journey timeline | The application displays the selected journey as ordered steps. |
| FR-08 | Save journeys | The user can save a route and access it later in the same browser. |
| FR-09 | Change preferences | The user can use supported interface preferences such as day/night theme. |
| FR-10 | Provide guidance | The application explains its route and transfer concepts through the information/FAQ section. |

### 6. Non-Functional Requirements

- **Usability:** Navigation and journey details should be understandable to first-time users.
- **Responsive design:** Pages should adapt to mobile, tablet, and desktop screens.
- **Readability:** Important details such as fare, duration, and transfer status should be easy to identify.
- **Feedback:** Interactive controls should provide clear visual feedback.
- **Maintainability:** Page-specific files and shared data/functions should remain organized.
- **Transparency:** Sample route information must not be presented as verified real-time data.

### 7. User Journey

```text
Open Humsafar
      |
Enter origin and destination
      |
Search the sample route dataset
      |
Review available route options
      |
Compare time, fare and transfers
      |
Check transfer safety
      |
Open the selected journey timeline
      |
Save the journey or review recovery guidance
```

### 8. Constraints and Assumptions

- The current demonstration uses a predefined JavaScript dataset.
- Route and timing information is sample data, not a live transport feed.
- Transfer safety is evaluated using rule-based calculations and the values in the sample dataset.
- Saved journeys and supported preferences are stored in the user's browser.
- The prototype does not depend on a live transport API or a dedicated production backend.

### 9. Success Criteria for the Prototype

The MVP can be considered successful when a user can:

- Enter a supported origin and destination.
- View matching route alternatives when sample data exists.
- Understand the main differences between route options.
- Identify a Safe, Tight, or Risky transfer.
- Open and understand a journey timeline.
- Save a journey and find it again in the same browser.

### 10. Out of Scope for the Current MVP

The following are possible future capabilities, not promises of the current prototype:

- Live bus location tracking and real-time arrival predictions.
- Direct integration with official AMTS, BRTS, or other transport feeds.
- Online ticket booking and payment.
- Guaranteed accessibility or safety information for every stop.
- Cloud accounts and cross-device journey synchronization.
- Automatic route discovery for every city and every possible stop pair.

---