# AI Payment Approval Operations Lab

**Digital bank.** Why are credit card purchases declined, and which ones can be approved safely?

**[Open the live app](https://guilhermecamaratta.github.io/ai-payment-approval-operations-lab/)** | **[Download the presentation (PDF)](https://github.com/guilhermecamaratta/ai-payment-approval-operations-lab/raw/refs/heads/main/docs/presentation.pdf)** | [Screenshots](#screenshots) | [AI analyst](#the-ai-analyst) | [Run locally](#run-locally)

![The first slide of the presentation](docs/screenshots/presentation.jpg)

A personal product study by **Guilherme Camaratta**. It takes one business problem from diagnosis to a decision, with an interactive presentation, working calculators, a product prototype and an AI analyst that can only read and calculate.

> **Educational study.** All data is synthetic. All companies, people and situations are fictional. There is no link to any real organization, and no commercial result is claimed.

## About the project

**The company.** A fictional digital bank that issues credit cards. Its customers use the card at merchants such as grocery delivery, electronics, city transport, pharmacies and monthly bills.

| Who takes part                         | Role                                                |
| -------------------------------------- | --------------------------------------------------- |
| **Customer**                           | Pays with the bank's credit card                    |
| **Merchant**                           | Sends the purchase for approval                     |
| **Payment processor and card network** | Carry the message between the merchant and the bank |
| **The bank**                           | Approves or declines the purchase in seconds        |

**The problem.** The approval rate is the share of purchase attempts that the bank approves. It fell in the second half of the year. When a good purchase is declined, the customer, the merchant and the bank all lose.

**What the study does.** It finds which merchant and which reason explain the fall, compares six fixes, and builds a weekly alert. Risk rules are never loosened to improve the rate.

**The question.** A digital bank sees the approval rate of its credit card fall. Which merchant explains the change, why, and what can be done without accepting more risk?

**The recommendation.** Fix the change at one merchant first, then refresh saved cards and choose a better day for automatic charges. Risk rules do not change to improve the rate.

Words used in the study:

- **Attempt:** One request to approve a credit card purchase.
- **Card details:** The card number, expiry date or status sent by the merchant is no longer valid.
- **Available limit:** The part of the credit limit that is still free.
- **Risk checks:** Rules that stop purchases that look like fraud.

## What is in the app

The app is open to everyone. No login, password or key is needed. It works on a computer and on a phone.

- **Present:** 12 slides on a light canvas, with notes, sources, index and timing.
- **Explore:** each slide with its conclusion, points and sources.
- **Approval lab:** operation overview, segment explorer, prevention scenario and project comparison.
- **Monitoring:** weekly control charts with a replay date, an alert board and a case to follow from detection to lesson.
- **Appendix:** data, terms, assumptions and test rules.
- **Ask the analyst:** a side panel, available on every page.

Point at a bar, a row, a card or a step to open a detail card with the numbers and the calculation behind it. The same cards open with the Tab key, or with a tap on a phone.

## Screenshots

### The main case

One merchant with an old gap, a break in week 31 and a partial recovery.

![The main case](docs/screenshots/diagnosis.jpg)

### Explore

The argument by section, with sources.

![Explore](docs/screenshots/overview.jpg)

### Segment explorer

Choose a merchant, a period or one cell to filter the reasons and the values.

![Segment explorer](docs/screenshots/decision-lab.jpg)

### Monitoring

Move the replay date to see only what was known at that moment, then follow the case.

![Monitoring](docs/screenshots/workflow.jpg)

### AI analyst

This screenshot shows guided mode, which does not call an AI model.

![The analyst with an answer and its evidence](docs/screenshots/ai-analyst.jpg)

## What I built

I worked alone on the product strategy, the interface, the frontend, the backend, the data generator, the models, the tests and the documentation.

- Synthetic credit card attempts for six merchants over 52 weeks, with a planted break and a partial recovery
- Approval by count and by value, with declines split by reason
- Control limits built from each merchant's own first 24 weeks
- A prevention scenario that never adds attempts
- Six projects ranked by impact and effort, with no double counting

## The AI analyst

The analyst has five tools. None of them can change anything.

| Tool                   | What it returns                                          | Type      |
| ---------------------- | -------------------------------------------------------- | --------- |
| `get_approval_summary` | Approval and declines, for all merchants or one          | Read      |
| `explain_merchant_d`   | Card-details declines before, during and after the break | Read      |
| `simulate_prevention`  | Approval if part of the declines were prevented          | Calculate |
| `get_weekly_signals`   | The monitoring board at the close of a week              | Read      |
| `rank_projects`        | The action plan and its inputs                           | Read      |

There are two modes, and the app always shows which one is active.

|                       | Guided analyst                                   | Live AI analyst                                              |
| --------------------- | ------------------------------------------------ | ------------------------------------------------------------ |
| Where                 | The public site, and the local app without a key | Only on your own computer                                    |
| Who picks the tool    | Fixed keyword rules                              | A language model, through the OpenAI API                     |
| Who writes the answer | A text template                                  | The language model                                           |
| Network               | None                                             | Calls the provider with your own key                         |
| Limits                | One question at a time                           | Four rounds of tools, a timeout and 12 questions per session |

Both modes use the same tools and the same argument checks. Every answer shows the tools that ran and their results. The live mode was tested with simulated provider responses, not with a real key.

```mermaid
flowchart LR
    Q[Question] --> G[Guided rules<br/>public site]
    Q --> L[Language model<br/>optional, local]
    G --> T[Five read-only tools]
    L --> T
    T --> D[Synthetic data and models]
    T --> A[Answer and evidence]
    A --> H[A person decides]
```

## Main assumptions

- Six fictional merchants, 52 weeks, 594,472 generated attempts
- Three decline reasons: card details, available credit and risk checks
- 6% contribution on recovered purchases and $6,000 per sprint
- Recovery rates from 8% to 75%, one for each project

What to keep in mind:

- A declined attempt is not a lost sale. Some people try again and succeed.
- The data shows when and where something changed. It does not show why.
- A stable problem never raises a change alert, so the board also shows the largest declined value.

The formulas are in the [methodology](docs/METHODOLOGY.md).

## Run locally

You need Node.js 22.12 or newer.

```sh
npm ci --ignore-scripts
npm run dev
```

Open http://127.0.0.1:4412. Everything works without a key.

| Command                         | What it does                                             |
| ------------------------------- | -------------------------------------------------------- |
| `npm test`                      | Runs the tests                                           |
| `npm run scan`                  | Looks for secrets and private files in the tracked files |
| `npm run build` and `npm start` | Builds and serves the local app                          |
| `npm run build:public`          | Builds and checks the public site                        |
| `npm run build:pdf`             | Prints the slides to `docs/presentation.pdf`             |
| `npm run capture`               | Updates the screenshots                                  |

The last two need an installed Chrome and a public build.

### Optional live mode

Set `OPENAI_API_KEY` and `OPENAI_MODEL` in the environment of the server process. Use your own values and never commit them. Without both, the app stays in guided mode. See [security](SECURITY.md).

## Technology

React, Vite, Node.js and JavaScript, with charts written as SVG. The OpenAI API is optional. The only fonts are open source and served by the site itself.

More detail: [architecture](docs/ARCHITECTURE.md), [deployment](docs/DEPLOYMENT.md) and [checks](docs/VERIFICATION.md).

## Author

**Guilherme Camaratta.** Personal study in product strategy, frontend, backend and AI.

No reuse license is granted at this time. Dependencies keep their own licenses.
