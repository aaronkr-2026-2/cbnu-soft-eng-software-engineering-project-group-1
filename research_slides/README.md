# MedConnect Research Methodology presentation

[Open the production presentation](https://medconnect-research-slides.vercel.app/).

Serve the folder from the repository root with `python3 -m http.server 8000 --directory research_slides` and open <http://localhost:8000/>. Use the arrow keys to navigate. Press **S** for speaker notes. The twelve slides are paced for **4:50**. The closing slide plays the original 540 × 330 GIF. The PDF displays a still frame. The [speaker script](../RESEARCH_PRESENTATION_SCRIPT.md) gives the full narration and timing.

For the submission PDF, open <http://localhost:8000/?print-pdf> in Chrome and print to PDF with background graphics enabled and no margins.

The deck deploys as a static Vercel project using the included `vercel.json`. Reveal.js, the theme and the logo are bundled locally.

The deck reproduces Tables I–III from the paper as HTML and includes its original Fig. 1. Table IV and Fig. 2 use the same Streamlit exports. The paper uses the [commit data](https://github.com/killashaw8/cbnu-soft-eng-software-engineering-project-group-1/blob/6dcc37f9aed6dc6c3e4e594a4b82794f0ace9e6b/analysis/commits.csv) and [AI-log data](https://github.com/killashaw8/cbnu-soft-eng-software-engineering-project-group-1/blob/6dcc37f9aed6dc6c3e4e594a4b82794f0ace9e6b/analysis/ai_log.csv) from the December 14 snapshot deployed to the [Streamlit research dashboard](https://cbnu-research-final.streamlit.app/). The deck includes legacy frontend commits. The reporting window ends December 14, and the latest commit is dated December 10.
