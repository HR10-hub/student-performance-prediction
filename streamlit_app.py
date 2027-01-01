"""Streamlit entry point for the same self-contained course dashboard."""
from pathlib import Path

import streamlit as st

st.set_page_config(page_title="Courseview", layout="wide")
page = Path(__file__).with_name("Courseview.html").read_text(encoding="utf-8")
st.iframe(page, height=1160)
