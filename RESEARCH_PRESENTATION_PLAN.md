# MedConnect research presentation plan

**Proposed focus.** Compare what the MedConnect development logs and explicit Git commit markers reveal about recorded AI assistance. This is a descriptive question for an individual paper using the shared Streamlit data. It narrows the earlier guided-versus-unconstrained proposal to what the exported data can answer. Use the same question in the final paper and confirm that teammates are pursuing different questions.

**Timing.** Seven slides in the assigned order, with a 4:35 target and 25 seconds of buffer. Present Tuesday, December 15. The slide PDF is due Monday, December 14 at 23:59. The paper is due Tuesday, December 15 at 23:59. The brief shows a placeholder for the upload location.

## 1. Tracking AI Assistance in MedConnect Development

**Paper title · 0:15**

- Subtitle. *A case study of development logs and Git commit messages*.
- Halimov Rahimjon Karimjon Ugli · Chungbuk National University · iamhalimov@chungbuk.ac.kr
- **Say:** “I used the MedConnect Streamlit project’s data to see where AI assistance shows up in our development records.”

## 2. Git messages may miss AI assistance that developers record elsewhere

**Introduction · 0:40**

- **What is known:** Repository history is a common source of development evidence [1]. MedConnect also kept dated AI-assistance logs.
- **Gap:** For MedConnect, it was unclear how much evidence each source would surface over the same period.
- **Research question:** “How does the evidence of AI assistance in MedConnect’s development logs compare with explicit AI markers in its Git commit messages over the same period?”
- **Say:** Explain that the two sources record different things. Logs describe assistance, while a commit message records a change and may include a marker about how it was made.

## 3. Prior work explains structured AI workflows and the limits of repository evidence

**Related work · 0:45**

- **Kalliamvakou et al. [1]** document pitfalls in interpreting GitHub activity as evidence of how software work happens.
- **Hassan et al. [2]** propose structured processes and artifacts for collaboration between developers and coding agents.
- **Bui [3]** describes how a terminal coding agent preserves project knowledge across sessions.
- **Say:** “These studies inform what to look for. I compare two sources of evidence from the same project over the same weeks.”

## 4. I counted dated AI-log entries and explicit commit markers over the same weeks

**Methods · 0:55**

Use **TABLE I. MedConnect dataset** as the main visual.

| Item | Scope |
| --- | --- |
| Study window | September 11 to November 19, 2026, inclusive |
| Git history | 132 non-merge commits in the full export, including legacy frontend |
| Development logs | 145 dated entries from the backend and Next.js AI logs |
| Time unit | 11 Monday-start weeks, with partial weeks at the start and end |

- **Analysis:** Count each AI-log row by its recorded date. Count each commit once by Git author date and flag explicit markers in the subject or body using the repository’s existing rules, such as `[AI]`, `ai-assisted`, and recognized AI co-author trailers. Group each count by week and retain zero weeks.
- **Say:** “I used the frozen CSVs behind the Streamlit dashboard. The log and commit counts describe two kinds of records, so I compare their visibility without pairing individual entries to commits.” Use the full export consistently. The dashboard’s default combined view excludes legacy frontend changes.

## 5. The logs contained 145 entries, and 0 of 132 commits matched an AI marker

**Results · 1:10**

- **Fig. 1. Weekly AI-log entries and commits with explicit AI markers.** Make this the largest element on the slide. Use bars for log entries and a thin line with markers at zero for tagged commits. Label the line directly, keep the zero visible, and put Monday start dates on the horizontal axis.
- **Say:** “The logs contain entries in 10 of the 11 weeks. The peak was 33 entries in the week starting October 12. The commit-message scan returned zero matches throughout the study window.”
- **Chart caption:** “Each series counts a different record type. The zero indicates no matches to the commit-message marker rules.”

## 6. Commit markers alone missed the AI activity documented in the logs

**Conclusion · 0:40**

- **Answer:** In this MedConnect snapshot, the development logs surfaced evidence of AI assistance that the commit-marker scan did not capture.
- **Limitation:** Log entries are self-reported and may describe overlapping work. The two sources cannot establish the share of commits that used AI.
- **Future work:** Add a task or pull-request ID to each log entry so a later study can verify which recorded activities link to code changes.
- **Say:** Close with the implication for measurement. Which records you collect determines what you can see about the development process.

## 7. References

**References · 0:10**

[1] E. Kalliamvakou, G. Gousios, K. Blincoe, L. Singer, D. M. Germán, and D. Damian, “The promises and perils of mining GitHub,” in *Proc. 11th Working Conf. Mining Software Repositories (MSR)*, 2014, pp. 92–101, doi: 10.1145/2597073.2597074. [Publisher](https://doi.org/10.1145/2597073.2597074)

[2] A. E. Hassan *et al.*, “Agentic software engineering: Foundational pillars and a research roadmap,” arXiv:2509.06216, 2025. [arXiv](https://arxiv.org/abs/2509.06216)

[3] N. D. Q. Bui, “Building effective AI coding agents for the terminal: Scaffolding, harness, context engineering, and lessons learned,” arXiv:2603.05344, 2026. [arXiv](https://arxiv.org/abs/2603.05344)

[4] MedConnect Development Team, “MedConnect Research Explorer,” 2026. [Streamlit dashboard](https://cbnu-research-final.streamlit.app/)

Close with the references visible and leave them on screen.

---

## Fig. 1 chart data for PowerPoint

These values were recalculated from [the AI-log export](https://github.com/aaronkr-2026-2/cbnu-research-research-files-killashaw8/blob/7692a33c3d3c4bfba2fc8889ab6550b00336a9e4/analysis/ai_log.csv) and [the commit export](https://github.com/aaronkr-2026-2/cbnu-research-research-files-killashaw8/blob/7692a33c3d3c4bfba2fc8889ab6550b00336a9e4/analysis/commits.csv) in the November 19 snapshot, with week coverage checked against [the weekly export](https://github.com/aaronkr-2026-2/cbnu-research-research-files-killashaw8/blob/7692a33c3d3c4bfba2fc8889ab6550b00336a9e4/analysis/weekly.csv). The commit flags were also checked against the original Git messages using the exporter’s marker rules. Use the data to build your own figure for the individual presentation.

| Week starting | AI-log entries | Commits with explicit AI markers |
| --- | ---: | ---: |
| Sep 7 | 5 | 0 |
| Sep 14 | 12 | 0 |
| Sep 21 | 0 | 0 |
| Sep 28 | 6 | 0 |
| Oct 5 | 13 | 0 |
| Oct 12 | 33 | 0 |
| Oct 19 | 6 | 0 |
| Oct 26 | 21 | 0 |
| Nov 2 | 17 | 0 |
| Nov 9 | 21 | 0 |
| Nov 16 | 11 | 0 |

Keep the slides brief and use the speaking cues for one timed rehearsal. Check that the chart, dates, and references are legible in the exported PDF.
