# MedConnect Research Methodology presentation

[Open the production presentation](https://medconnect-research-slides.vercel.app/).

Serve the folder from the repository root with `python3 -m http.server 8000 --directory research_slides` and open <http://localhost:8000/>. Use the arrow keys to navigate. Press **S** for speaker notes. The seven slides are paced for **4:35**.

For the submission PDF, open <http://localhost:8000/?print-pdf> in Chrome and print to PDF with background graphics enabled and no margins.

The deck deploys as a static Vercel project using the included `vercel.json`. Reveal.js, the theme and the logo are bundled locally.

The methods table and weekly chart use the November 19 snapshot of the [commit data](https://github.com/aaronkr-2026-2/cbnu-research-research-files-killashaw8/blob/7692a33c3d3c4bfba2fc8889ab6550b00336a9e4/analysis/commits.csv) and [AI-log data](https://github.com/aaronkr-2026-2/cbnu-research-research-files-killashaw8/blob/7692a33c3d3c4bfba2fc8889ab6550b00336a9e4/analysis/ai_log.csv). The chart counts dated AI-log entries and commits matching the exporter's explicit marker rules. The [Streamlit research dashboard](https://cbnu-research-final.streamlit.app/) can show newer records.
