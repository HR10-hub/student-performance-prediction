"""Create descriptive charts from the full UCI sample."""
import matplotlib.pyplot as plt
import pandas as pd
from train import ROOT, load_data


def charts():
    data = load_data()
    fig, axes = plt.subplots(2, 2, figsize=(10, 6.5), layout='constrained')
    attendance = pd.cut(data.absences, [-1,0,5,10,100], labels=['0','1–5','6–10','11+'])
    for ax, (key, labels, title) in zip(axes.flat, [
        ('studytime', ['<2','2–5','5–10','>10'], 'Weekly study time (hours)'),
        (attendance, None, 'Recorded absences'),
        ('failures', None, 'Past failures'),
        ('activities', ['No','Yes'], 'Extracurricular participation')]):
        means = data.groupby(key, observed=True).G3.mean()
        bars = ax.bar(range(len(means)), means, width=.56, color='#087c72')
        ax.set_xticks(range(len(means)), labels if labels else means.index)
        ax.set_title(title, loc='left', weight='bold', color='#102f3a')
        ax.set_ylim(0,16)
        ax.set_ylabel('Mean final grade')
        ax.spines[['top','right','left']].set_visible(False)
        ax.bar_label(bars, fmt='%.2f', padding=3)
    fig.savefig(ROOT/'results/factors.png',dpi=180)
    plt.close(fig)


if __name__ == '__main__':
    charts()
