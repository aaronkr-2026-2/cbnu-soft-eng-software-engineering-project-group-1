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
| Study window | September 11 to December 14, 2026, inclusive. Latest recorded activity December 10. |
| Git history | 189 non-merge commits in the full export, including legacy frontend |
| Development logs | 183 dated entries from the backend and Next.js AI logs |
| Time unit | 15 Monday-start weeks, with partial weeks at the start and end |

- **Analysis:** Count each AI-log row by its recorded date. Count each commit once by Git author date and flag explicit markers in the subject or body using the repository’s existing rules, such as `[AI]`, `ai-assisted`, and recognized AI co-author trailers. Group each count by week and retain zero weeks.
- **Say:** “I used the December 14 snapshot behind the Streamlit dashboard. The last commit was on December 10, and the last dated AI-log entry was on December 6.” Use the full export consistently. The dashboard’s default combined view excludes legacy frontend changes.

## 5. The logs contained 183 entries, and 5 of 189 commits matched an AI marker

**Results · 1:10**

- **Fig. 1. Weekly AI-log entries and commits with explicit AI markers.** Use grouped bars and keep a common zero baseline. Label weeks by their Monday start dates.
- **Say:** “The peak was 33 log entries in the week starting October 12. From November 20 through December 14, there were 53 non-merge commits and 35 AI-log entries. All five matches occurred in that later period, and each used an AI co-author trailer.”
- **Chart caption:** “Weekly AI-log entries and commits with explicit AI markers. From Nov 20 to Dec 14, the snapshot contains 53 commits, 35 log entries, and all 5 marker matches.”

## 6. The logs documented AI assistance before commit markers appeared

**Conclusion · 0:40**

- **Answer:** The development logs recorded AI assistance starting in September. The first explicit AI commit marker appeared on November 24.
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

These values were recalculated from [the AI-log export](https://github.com/killashaw8/cbnu-soft-eng-software-engineering-project-group-1/blob/6dcc37f9aed6dc6c3e4e594a4b82794f0ace9e6b/analysis/ai_log.csv) and [the commit export](https://github.com/killashaw8/cbnu-soft-eng-software-engineering-project-group-1/blob/6dcc37f9aed6dc6c3e4e594a4b82794f0ace9e6b/analysis/commits.csv) in the December 14 Streamlit snapshot. The commit flags were also checked against the original Git messages. The reporting window includes December 14 as a partial week with no records.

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
| Nov 16 | 23 | 0 |
| Nov 23 | 7 | 2 |
| Nov 30 | 19 | 1 |
| Dec 7 | 0 | 2 |
| Dec 14 | 0 | 0 |

Keep the slides brief and use the speaking cues for one timed rehearsal. Check that the chart, dates, and references are legible in the exported PDF.
