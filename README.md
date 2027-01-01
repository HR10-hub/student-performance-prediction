# Student Performance Prediction System

Harshith Raju H M · SkillOrbit machine learning capstone

Courseview estimates a final grade out of 20 after the second assessment. It runs locally without a server, account or network connection.

[Live dashboard](https://hr10-hub.github.io/student-performance-prediction/) · [Repository](https://github.com/HR10-hub/student-performance-prediction)

## Open the dashboard

Extract the ZIP first. Open **dashboard/index.html** in a browser. Keep model.js and app.js beside it. The optional standalone Courseview.html combines the same files into a single page. Each example profile keeps a separate set of inputs for each course until a reset or page reload.

Try Dev in Portuguese. The estimate starts at 9.16. Set the second grade to 13 and weekly study time to 2 to 5 hours. The result becomes 12.90. Changing only absences changes the advice without changing the score. Use Reset examples to restore the initial values.

Expand **Explore the historical data** to compare earlier marks, study hours, extracurricular participation, absences and past failures. Select Second grade to see how final grades differ across the three groups.

For Streamlit, install the requirements below and run `streamlit run streamlit_app.py`. This launches the same dashboard inside Streamlit. GitHub Pages serves the browser files directly. Run `python build_dashboard.py` after editing any browser files to refresh the standalone and Streamlit versions. Training also rebuilds them.

## Reproduce the study

Run these commands in the extracted folder with Python 3.12 in a fresh virtual environment.

```sh
python -m pip install -r requirements.txt
python train.py
python analysis.py
python -m unittest -v
```

For the notebook, install JupyterLab with `python -m pip install jupyterlab` in the same environment. Run `jupyter lab StudentPerformance.ipynb` from this directory. Running the notebook or training script replaces generated outputs. Load only trusted joblib files.

## Files

- train.py builds the grouped split, validates three models, evaluates the winner and exports the scoring coefficients.
- analysis.py plots descriptive means. StudentPerformance.ipynb walks through the study and includes executed outputs.
- data/ contains both original course files, the UCI dictionary and the original R script showing the matching fields. R is optional.
- results/ contains validation MAE, held-out predictions, the confusion matrix, exploratory plots and the fitted pipeline.
- dashboard/ contains the browser application. To host it, serve the entire directory as static files with index.html as the entry point.
- docs/ contains the report, editable slides, slides as PDF, dashboard screenshots, captioned MP4 demo and viva guide.

## Interpretation

The project uses the unrounded score to assign low (below 10), average (10 to below 14) or high (14 and above). These thresholds are project choices. A displayed value can round to a boundary. The second grade alone had a better test MAE than linear regression (0.814 versus 0.888). The model caught 45 of 46 low outcomes but also flagged 31 average outcomes as low. Do not use it to grade students or restrict opportunities.

The source describes weekly study time in bands and extracurricular participation. It lacks a direct measure of classroom engagement. The time window for absences is unclear, so the model excludes that field. Illustrative study suggestions do not estimate causal effects. The sample covers two schools and needs validation elsewhere.

## Data credit

P. Cortez (2008). [Student Performance](https://doi.org/10.24432/C5TG7T), UCI Machine Learning Repository. Original files redistributed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The analysis stacks the two courses and adds a subject label. Derived charts and summaries use this combined sample.

## Class overview and CSV import

Open Class overview to see 12 fictional profiles and predicted band counts by subject. Use Open to edit a profile, or enter a unique alias and choose Add student. Replace both sets of example grades. Edit an alias directly in the table and press Enter. Select a second profile under Compare with.

Download class CSV saves all input values. Import CSV accepts Sample-Class.csv or a file with the same header, one row per student and 2–500 unique aliases. A valid import replaces the roster after confirmation. A rejected file leaves the class unchanged. Use UTF-8 and comma separators. Avoid names or identifying information.

Each subject has six integers in this order. First and second marks range from 0 to 20, failures from 0 to 3 and absences from 0 to 75. Study codes 1 through 4 mean under 2, 2–5, 5–10 and over 10 hours per week. Activities are 0 for no or 1 for yes. Scores are recomputed locally. Save your CSV before resetting or reloading.
