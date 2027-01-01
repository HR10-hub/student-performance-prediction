"""Bundle the browser files for offline use and Streamlit."""
from pathlib import Path


def build():
    source = Path(__file__).resolve().parent / 'dashboard'
    html = (source / 'index.html').read_text(encoding='utf-8')
    for script in ['model.js', 'app.js']:
        code = (source / script).read_text(encoding='utf-8')
        html = html.replace(f'<script src="{script}"></script>', f'<script>{code}</script>')
    (source.parent / 'Courseview.html').write_text(html, encoding='utf-8')


if __name__ == '__main__':
    build()
