# MedConnect research presentation script

**Target time:** 4:50. The ranges show elapsed time. Bracketed cues are actions for the presenter.

## 1. Title · 0:00–0:10

Hi, I’m Rahimjon Halimov, also known as Neo. I compared how MedConnect’s logs and Git history record AI assistance.

## 2. Research gap · 0:10–0:30

MedConnect is a healthcare appointment platform. Imagine studying its development before and after the team started using AI. If you set the cutoff at the first AI credit in Git, earlier assisted work could end up in your baseline. The open question was how much of that earlier activity the logs could reveal.

## 3. Main research question · 0:30–0:45

My question was, how did the development logs and Git commit messages differ in when and how they documented AI assistance? I compared the earliest dates, then looked at which tools each source named.

## 4. Related work · 0:45–1:05

Kalliamvakou and colleagues explain why GitHub activity can give an incomplete picture. AIDev studies agent-authored pull requests, while SWE-chat captures interactions within coding sessions. I brought that distinction into a single project, where both sources could be compared over the same dates.

## 5. Methods · 1:05–1:40

[Point to Table I.]

I used the December 14 snapshot of the Streamlit dashboard. It contains 189 non-merge commits and 183 dated AI-log entries from the backend and Next.js frontend. The Git count includes the legacy frontend. I grouped commits by author date and log entries by recorded session date, using Monday-start weeks. The export flagged explicit AI markers in commit messages. I checked the five matches against the original messages and used the first marked date, November 24, as the boundary.

## 6. Timeline · 1:40–2:20

[Point first to the September dates, then to the first orange bar in Fig. 1.]

The first dated log entry is from September 12. It names Codex and describes work on the MongoDB API and application logging. The first two marked commits are dated November 24. That’s 73 calendar days later. The blue bars show that the team had already recorded assistance across several weeks before that first Git credit. The highest weekly count was 33 entries in the week starting October 12.

## 7. The period before Git attribution · 2:20–2:55

[Point to the first row of Table II, then to Table IV.]

Before November 24, the logs contained 164 of the 183 entries, or about 90 percent. Git contained 154 commits dated to that same period and none carried an explicit marker. The early records came from both applications. The backend recorded 104 of its 112 entries before the cutoff, and the frontend recorded 60 of its 71.

## 8. Weekly commit activity · 2:55–3:25

[Point to the October 12 bar in Fig. 2.]

This chart puts the explicit credits in context by showing every commit in the export. The week of October 12 had 20 commits and zero explicit AI markers, even though the logs recorded 33 entries. That comparison is at the week level. It cannot tell us which log entry, if any, belongs to a particular commit.

## 9. Tool attribution · 3:25–3:55

[Point to Table III.]

All 183 log entries carry the Codex label. All five matching commit trailers credit Copilot Autofix. In the week of December 7, two commits credited Autofix and neither log had an entry. Looking at both sources shows recorded Codex sessions and specific changes that received explicit Autofix credit.

## 10. Conclusion · 3:55–4:35

For this project, the first recorded Codex session precedes the first explicit Git credit by 73 days. A baseline ending on November 23 would therefore already include weeks with documented AI assistance. The logs are self-reported and may overlap, and explicit credits may be missing from commits. This study cannot estimate the percentage of commits that involved AI. A follow-up could capture a task or pull request ID in each log entry so we can trace a recorded session to the changes it informed.

## 11. References · 4:35–4:45

The paper’s references and the exact December 14 dataset are linked here.

## 12. Closing · 4:45–4:50

Thank you. I’m happy to take questions.
