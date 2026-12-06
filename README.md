<div align="center">

![Prompt Builder with a meeting summary prompt scoring 88](docs/builder.png)

[![Live](https://img.shields.io/badge/Live_app-GitHub_Pages-ff9b73?style=flat-square&labelColor=140f1f)](https://bigo47025.github.io/prompt-builder/)
[![License](https://img.shields.io/badge/License-MIT-lightgrey?style=flat-square&labelColor=140f1f)](LICENSE)

</div>

# Prompt Builder

Fill in six fields (role, goal, context, constraints, output format, examples) and watch a clear prompt take shape. A score tells you how clear, specific and well-bounded it is, and short tips say what to fix. Start from a template or from scratch, then copy or download the result.

**[Open the live app](https://bigo47025.github.io/prompt-builder/)**

> Unofficial fan project, not affiliated with xAI or Grok. It makes no network calls and works with any chat assistant.

## What you can do

- **Six fields** with a **live preview** that updates as you type, plus a word and rough token count
- **Three scores** (clarity, specificity, constraints) and an overall score with a label from Empty to Strong
- **Tips** that name the single most useful change, such as "add a number to the length limit" or "say what to do when unsure"
- **Two prompt styles**: Markdown sections or XML-style tags
- **Template library** with ten invented starters (meeting summary, polite email reply, explain it simply, code review, study plan, product description, spreadsheet insights, weekend itinerary, rewrite in a new tone, interview practice), filterable by category
- **Copy** the prompt, **download** as .txt, .md or .json, **save** prompts in your browser, and **import** a JSON file later

## Examples

| Builder | Template library |
| :---: | :---: |
| <img src="docs/builder.png" width="420" alt="Six fields, live prompt and score of 88"> | <img src="docs/library.png" width="420" alt="Template library with category filters"> |

<p align="center"><img src="docs/mobile.png" width="260" alt="Phone layout"></p>

## How the score works

It is a set of plain rules, not an AI model. Clarity rewards a defined role and a goal that starts with an action. Specificity rewards context, numbers, a named format and examples, and penalizes vague words like "stuff" and "good". Constraints rewards clear limits and an "if unsure" rule. Treat it as a checklist, not a verdict.

## Privacy

Everything stays in this browser's local storage. Nothing is uploaded and there is no account.

## Run it yourself

No build step and no packages.

```bash
git clone https://github.com/Bigo47025/prompt-builder
cd prompt-builder
python3 -m http.server 8000     # then open http://localhost:8000
node tests/test_core.js         # unit checks for the logic
```

## Files

| File | What it is |
| --- | --- |
| `index.html`, `styles.css`, `app.js` | The page |
| `core.js` | Prompt builder, scoring, tips, export and import (runs in the browser and in Node) |
| `templates.js` | The template library (all invented) |
| `docs/` | Screenshots used in this README |
| `tests/test_core.js` | Node checks for the logic |
| `tests/shots.js` | Headless Chrome script that exercises the page and captures the screenshots |

## License

MIT. See [LICENSE](LICENSE).

Unofficial fan project, not affiliated with xAI or Grok.
