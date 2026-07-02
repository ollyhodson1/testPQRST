# PQRST Pain Assessment EPR Simulation

A Vite/React teaching app that gives students an NHS-style electronic patient record screen for completing a PQRST pain assessment.

## Run locally

```bash
npm install
npm run dev
```

## Edit the scenario

Most editable teaching content is in:

```text
src/main.jsx
```

Look near the top for the patient details, observations, medication list, scenario background, red flag options and intervention choices.

## Deploy on GitHub Pages using the docs folder

This project is already set up for the simple GitHub Pages workflow where GitHub serves the `/docs` folder from the main branch.

1. Upload the full project folder to a GitHub repository.
2. In the repository, go to **Settings** → **Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Set the branch to **main** and the folder to **/docs**.
5. Save.

If you edit the React source later, rebuild the docs folder before pushing:

```bash
npm install
npm run build
```

The build uses relative asset paths, so it should work even if the repository has a GitHub Pages URL such as `https://username.github.io/repository-name/`.

## Notes

This is a generic NHS/EPR-inspired teaching interface. It does not connect to a real EPR, store identifiable patient data, or copy a live NHS clinical system.
