# Tutku Ayavefe — CV

Personal CV website for Tutku Ayavefe, QA and test automation engineer based in Karlsruhe, Germany.

**Live CV:** [tutkuayavefe.github.io/cv/](https://tutkuayavefe.github.io/cv/)

## Features

- Responsive, static HTML/CSS/JavaScript website
- Professional experience, skills, education, languages and certificates
- Contact via email and LinkedIn (the public version omits the phone number)
- PDF and Word export controls

## Run locally

```sh
git clone https://github.com/tutkuayavefe/cv.git
cd cv
python3 -m http.server 8000
```

Open <http://localhost:8000/>. No application server or package installation is required.

## Export

- **Export PDF:** opens the browser print dialog; select **Save as PDF**.
- **Export Word:** downloads a Word-compatible HTML-based `.doc` file (not a native `.docx`).

## Project structure

- `index.html` — CV content and semantic markup
- `styles.css` — responsive layout and print styles
- `app.js` — PDF/Word export controls

## Deployment

GitHub Pages serves the root of the `master` branch over HTTPS. Committing updates to this branch automatically triggers a new deployment. Keep private contact details out of the public repository and its commit history.
