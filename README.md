<div align="center">

<a href="https://bigo47025.github.io/prompt-builder/"><img src="docs/hero.png" alt="Prompt Builder screenshot" width="100%"></a>

# Prompt Builder

**Fill in six fields and watch a clear, well-bounded prompt take shape, with a score and tips.**

<a href="https://bigo47025.github.io/prompt-builder/"><img alt="Live demo" src="https://img.shields.io/badge/Live_demo-open-fb923c?style=for-the-badge&logo=githubpages&logoColor=white"></a>
<img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black">
<img alt="HTML5" src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white">
<img alt="CSS" src="https://img.shields.io/badge/CSS-663399?style=for-the-badge&logo=css&logoColor=white">
<a href="LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/License-MIT-3fb950?style=for-the-badge"></a>

### [Open the live app →](https://bigo47025.github.io/prompt-builder/)

</div>

Fill in six fields (role, goal, context, constraints, output format, examples) and watch a clear prompt take shape. A score tells you how clear, specific and well-bounded it is, and short tips say what to fix. Start from a template or from scratch, then copy or download the result.

> Unofficial fan project, not affiliated with xAI or Grok. It makes no network calls and works with any chat assistant.

## Features

- **Six fields** with a **live preview** that updates as you type, plus a word and rough token count
- **Three scores** (clarity, specificity, constraints) and an overall score with a label from Empty to Strong
- **Tips** that name the single most useful change, such as "add a number to the length limit" or "say what to do when unsure"
- **Two prompt styles**: Markdown sections or XML-style tags
- **Template library** with ten invented starters (meeting summary, polite email reply, explain it simply, code review, study plan, product description, spreadsheet insights, weekend itinerary, rewrite in a new tone, interview practice), filterable by category
- **Copy** the prompt, **download** as .txt, .md or .json, **save** prompts in your browser, and **import** a JSON file later

## Screenshots

| Builder | Template library |
| :---: | :---: |
| <img src="docs/screenshots/builder.png" width="420" alt="Six fields, live prompt and score of 88"> | <img src="docs/screenshots/library.png" width="420" alt="Template library with category filters"> |

<p align="center"><img src="docs/screenshots/mobile.png" width="260" alt="Phone layout"></p>

## How it works

### How the score works

It is a set of plain rules, not an AI model. Clarity rewards a defined role and a goal that starts with an action. Specificity rewards context, numbers, a named format and examples, and penalizes vague words like "stuff" and "good". Constraints rewards clear limits and an "if unsure" rule. Treat it as a checklist, not a verdict.

## Privacy

Everything stays in this browser's local storage. Nothing is uploaded and there is no account.

## Tech

- JavaScript
- HTML
- CSS
- No build step, no framework, no server: static files on GitHub Pages

## Run locally

```sh
git clone https://github.com/Bigo47025/prompt-builder.git
cd prompt-builder
```

No build step and no packages.

```bash
python3 -m http.server 8000     # then open http://localhost:8000
node tests/test_core.js         # unit checks for the logic
```

## Project structure

```text
prompt-builder/
├── assets/
│   ├── css/  # styles
│   │   └── styles.css  # The page
│   ├── img/  # icons and images
│   │   └── icon.svg
│   └── js/  # app code
│       ├── app.js  # The page
│       ├── core.js  # Prompt builder, scoring, tips, export and import (runs in the…
│       └── templates.js  # The template library (all invented)
├── docs/  # Screenshots used in this README
│   ├── screenshots/  # screenshots used in this README
│   │   ├── builder.png
│   │   ├── library.png
│   │   └── mobile.png
│   ├── hero.png  # README hero image
│   └── social-preview.png  # 1280×640 link preview image
├── tests/  # automated tests
│   ├── shots.js  # Headless Chrome script that exercises the page and captures the…
│   └── test_core.js  # Node checks for the logic
├── index.html  # the page (GitHub Pages serves it from the repo root)
├── LICENSE  # MIT
└── README.md
```

## License

Released under the [MIT License](LICENSE).

MIT. See [LICENSE](LICENSE).

Unofficial fan project, not affiliated with xAI or Grok.
