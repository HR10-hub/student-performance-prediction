# Viva preparation

**Why regression when the output is a category?** A score keeps the distance between marks. A later threshold step converts it to a performance band. A prediction of 9.9 for an actual 10 is a tiny numerical error but still changes the band.

**What does the second grade contribute?** Holding the other inputs fixed, a one-point increase in G2 adds about 0.947 points to the linear prediction before clipping. The G1 coefficient is about 0.147.

**Why group the split?** A pupil can appear in both subjects. Matching on the 13 UCI fields reduces the chance of testing on an already represented pupil. These fields are an approximate key, not a unique student ID.

**Why fit preprocessing inside each fold?** Computing medians and scaling constants on all records would let validation data influence the training process.

**Which model won?** Linear regression had the lowest validation MAE among three trained methods. Copying G2 gave lower test MAE and higher band accuracy. Linear regression improved RMSE slightly, which gives large errors more weight.

**What does macro F1 mean?** Compute the harmonic mean of precision and recall separately for each band, then average those three scores equally. Linear regression achieved 0.783.

**What is the largest practical concern?** Only 45 of 76 low predictions were correct. Check recent work and ask about missing assignments before acting on the forecast.

**Why can study time have a small negative weight?** The chart compares different groups. The regression adjusts for earlier grades and other inputs. Neither comparison establishes how extra study would change a specific student's outcome.

**How does the app run without Python?** Training folds the scaler into the linear weights. JavaScript computes the weighted sum plus the intercept and limits it to the grade range. An automated test compares the exported coefficients with Python across all records.

**What would improve this project?** Test on a later cohort, compare against G2 again and investigate an earlier forecast using only information available after the first assessment.

**What does the historical view add?** It shows the number of records behind each mean. The 291 records below 10 in period two averaged 7.08 in the final assessment. The 242 records at 14 or above averaged 15.77. This is a group comparison, not a prediction for one person.

**How do the deployments differ?** GitHub Pages serves the dashboard directly. The Streamlit entry point embeds the same HTML locally. Both use the weights and historical summaries exported by train.py.

**Does importing a class retrain the model?** No. Each row supplies two sets of inputs to the existing model. The class means and band counts change. The historical UCI summaries stay fixed.
