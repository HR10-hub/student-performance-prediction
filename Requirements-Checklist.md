# Student Performance Prediction System
Harshith Raju H M · SkillOrbit machine learning capstone

[Open Courseview](https://hr10-hub.github.io/student-performance-prediction/) · [Source repository](https://github.com/HR10-hub/student-performance-prediction)

## Five project modules

| Brief | Implementation and evidence |
|---|---|
| 1. Collection and preprocessing | train.py loads both UCI course files, checks missing cells and duplicates, drops duplicate rows, imputes missing features, standardises numbers and one-hot encodes categories inside each fold. Report page 3 explains the group split. |
| 2. Exploratory analysis | StudentPerformance.ipynb, analysis.py and report pages 2 and 6 cover study hours, absence counts, prior failures, extracurricular participation and the two internal grades. The historical dashboard menu displays group means and record counts. |
| 3. Performance prediction | train.py compares linear regression, decision tree and random forest. The selected linear model predicts a score out of 20 and assigns low, average or high. Report page 4 compares against two baselines and gives the confusion matrix. |
| 4. Dashboard | Courseview.html and streamlit_app.py show predicted scores, 12 editable student profiles, two subjects and trends from the first grade through the forecast. The final value is an estimate. |
| 5. Recommendations | dashboard/app.js uses missed classes, study time, past failures, falling grades and the subject gap to suggest attendance planning, extra study, targeted practice and catch-up work. |

## Submission materials

The ZIP contains source code, data, the fitted model and results. The docs folder contains Report.pdf, Presentation.pptx, a PDF copy of the slides, eight dashboard screenshots and Demo.mp4. Project-Links.txt lists the repository and the live application. README.md explains installation and testing.

## Scope and interpretation

The brief allows an educational dataset. UCI records absences rather than attendance percentages and extracurricular activities rather than direct classroom participation. No missing classroom behaviour was invented. The browser version runs on GitHub Pages and the same page runs locally through Streamlit. The hosting providers in the brief are recommendations. MySQL is optional. The 25-day plan is a suggested schedule, not an activity log.
The class overview supports editable aliases, individual comparisons, batch CSV import and per-subject means with band counts. Sample-Class.csv contains fictional demonstration inputs.
