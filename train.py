"""Train and compare period-two forecasts on UCI course records."""
from pathlib import Path
import json
import joblib
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestRegressor
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LinearRegression
from sklearn.metrics import confusion_matrix, f1_score, mean_absolute_error, root_mean_squared_error
from sklearn.model_selection import GroupKFold, GroupShuffleSplit, cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.tree import DecisionTreeRegressor

ROOT = Path(__file__).resolve().parent
NUM = ['G1', 'G2', 'studytime', 'failures']
CAT = ['subject', 'activities']
KEY = 'school sex age address famsize Pstatus Medu Fedu Mjob Fjob reason nursery internet'.split()
LABELS = ['Low', 'Average', 'High']


def load_data():
    records = []
    for code, subject in [('mat', 'Mathematics'), ('por', 'Portuguese')]:
        raw = pd.read_csv(ROOT / f'data/student-{code}.csv', sep=';')
        records.append(raw.assign(subject=subject))
    data = pd.concat(records, ignore_index=True)
    print('Rows, duplicates, missing cells:', len(data), data.duplicated().sum(),
          data.isna().sum().sum())
    return data.drop_duplicates().dropna(subset=['G3']).reset_index(drop=True)


def bands(score):
    return np.digitize(score, [10, 14])


def pipeline(model):
    numeric = make_pipeline(SimpleImputer(strategy='median'), StandardScaler())
    category = make_pipeline(SimpleImputer(strategy='most_frequent'),
                             OneHotEncoder(drop='first', handle_unknown='ignore'))
    return make_pipeline(ColumnTransformer([('num', numeric, NUM), ('cat', category, CAT)]), model)


def train():
    data = load_data()
    groups = data.groupby(KEY, dropna=False).ngroup()
    split = GroupShuffleSplit(n_splits=1, test_size=.2, random_state=42)
    a, b = next(split.split(data, groups=groups))
    assert set(groups[a]).isdisjoint(groups[b])
    print(len(a), len(b), groups.nunique())
    x, y = data[NUM + CAT], data.G3
    candidates = {'Linear regression': LinearRegression(),
                  'Decision tree': DecisionTreeRegressor(min_samples_leaf=12, random_state=42),
                  'Random forest': RandomForestRegressor(n_estimators=160, min_samples_leaf=4,
                                                         random_state=42)}
    scores, fitted = {}, {}
    for name, model in candidates.items():
        pipe = pipeline(model)
        folds = cross_val_score(pipe, x.loc[a], y[a], groups=groups[a],
                                cv=GroupKFold(5), scoring='neg_mean_absolute_error')
        scores[name] = -folds.mean()
        fitted[name] = pipe.fit(x.loc[a], y[a])
    winner = min(scores, key=scores.get)
    print(winner, scores)
    out = ROOT / 'results'
    pd.Series(scores, name='CV MAE').to_csv(out / 'validation.csv')
    pipe = fitted[winner]
    predicted = pipe.predict(x.loc[b]).clip(0, 20)
    actual = y[b].to_numpy()
    for label, p in [('Mean', np.full(len(b), y[a].mean())), ('G2', data.G2[b]), (winner, predicted)]:
        print(label, mean_absolute_error(actual, p), root_mean_squared_error(actual, p),
              np.mean(bands(actual) == bands(p)), f1_score(bands(actual), bands(p), average='macro'))
    matrix = confusion_matrix(bands(actual), bands(predicted), labels=[0, 1, 2])
    print(matrix)
    pd.DataFrame(matrix, index=LABELS, columns=LABELS).to_csv(out / 'confusion.csv')
    data.loc[b, ['subject','G1','G2','G3']].assign(predicted=predicted,
        error=abs(predicted-actual)).to_csv(out / 'test.csv', index=False)
    print(data.groupby('subject')[['G1','G2','G3']].mean())
    for col in ['studytime','activities','failures', pd.cut(data.absences, [-1,0,5,10,100])]:
        print(data.groupby(col, observed=True).G3.agg(['size','mean']))
    joblib.dump(pipe, out / 'model.joblib', compress=3)
    # Fold the scaler into the coefficients for dependency-free offline scoring.
    if isinstance(pipe[-1], LinearRegression):
        scale = pipe[0].named_transformers_['num'][-1]
        weights = pipe[-1].coef_.copy()
        weights[:4] /= scale.scale_
        bias = pipe[-1].intercept_ - weights[:4] @ scale.mean_
        encoded = np.column_stack([x[NUM], x.subject.eq('Portuguese'), x.activities.eq('yes')])
        np.testing.assert_allclose(encoded @ weights + bias, pipe.predict(x), atol=1e-9)
        model = dict(weights=weights.tolist(), bias=bias,
                     means=data.groupby('subject')[['G1','G2','G3']].mean().round(2).values.tolist())
        history = []
        for field, edges, labels in [
            ('studytime', [0,1,2,3,4], ['Under 2 hours','2 to 5 hours','5 to 10 hours','Over 10 hours']),
            ('absences', [-1,0,5,10,100], ['None','1 to 5','6 to 10','11 or more']),
            ('failures', [-1,0,1,2,3], ['None','One','Two','Three']),
            ('activities', None, None),
            ('G1', [-1,9,13,20], ['Below 10','10 to 13','14 to 20']),
            ('G2', [-1,9,13,20], ['Below 10','10 to 13','14 to 20'])
        ]:
            groups = pd.cut(data[field], edges, labels=labels) if edges else data[field]
            history.append([[str(k), len(v), round(float(v.mean()), 2)]
                            for k, v in data.groupby(groups, observed=True).G3])
        model['history'] = history
        (ROOT / 'dashboard/model.js').write_text('const model = ' + json.dumps(model) + ';\n')
    else:
        raise RuntimeError('Dashboard export requires a linear winner. Review model selection.')
    from build_dashboard import build
    build()
    return pipe, data, a, b


if __name__ == '__main__':
    train()
