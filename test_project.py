"""Regression checks for the included data, predictions and web export."""
import json
import unittest

import joblib
import numpy as np
import pandas as pd
from sklearn.metrics import confusion_matrix

from train import ROOT, NUM, CAT, bands, load_data


class ProjectChecks(unittest.TestCase):
    def test_thresholds(self):
        np.testing.assert_equal(bands([0, 9.99, 10, 13.99, 14, 20]), [0, 0, 1, 1, 2, 2])

    def test_metrics(self):
        rows = pd.read_csv(ROOT / 'results/test.csv')
        self.assertEqual(len(rows), 210)
        self.assertAlmostEqual((rows.G3 - rows.predicted).abs().mean(), .887533, places=5)
        expected = pd.read_csv(ROOT / 'results/confusion.csv', index_col=0)
        np.testing.assert_equal(confusion_matrix(bands(rows.G3), bands(rows.predicted)), expected.values)

    def test_export(self):
        data = load_data()
        pipe = joblib.load(ROOT / 'results/model.joblib')
        js = (ROOT / 'dashboard/model.js').read_text()
        model = json.loads(js.split('=', 1)[1].strip().rstrip(';'))
        x = np.column_stack([data[NUM], data.subject.eq('Portuguese'), data.activities.eq('yes')])
        np.testing.assert_allclose(x @ model['weights'] + model['bias'],
                                   pipe.predict(data[NUM + CAT]), atol=1e-9)

    def test_history_and_bundle(self):
        script = (ROOT / 'dashboard/model.js').read_text()
        history = json.loads(script.split('=', 1)[1].strip().rstrip(';'))['history']
        self.assertEqual(len(history), 6)
        for rows in history:
            self.assertEqual(sum(row[1] for row in rows), 1044)
        self.assertEqual(history[-1][-1], ['14 to 20', 242, 15.77])
        html = (ROOT / 'Courseview.html').read_text()
        for name in ['model.js', 'app.js']:
            self.assertIn((ROOT / 'dashboard' / name).read_text(), html)

    def test_missing_inputs(self):
        model = joblib.load(ROOT / 'results/model.joblib')
        sample = load_data()[NUM + CAT].head(1).copy()
        sample['G1'] = np.nan
        sample.loc[0, 'activities'] = np.nan
        self.assertTrue(np.isfinite(model.predict(sample)).all())


if __name__ == '__main__':
    unittest.main()
