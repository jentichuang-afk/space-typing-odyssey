import streamlit as st
import streamlit.components.v1 as components
import os

# Set page config
st.set_page_config(
    page_title="Space Typing Odyssey",
    layout="wide",
    initial_sidebar_state="collapsed",
)

# Function to load external files
def load_file(file_path):
    with open(file_path, 'r', encoding='utf-8') as f:
        return f.read()

# Load project files
base_path = os.path.dirname(__file__)
html_content = load_file(os.path.join(base_path, 'index.html'))
css_content = load_file(os.path.join(base_path, 'styles.css'))
js_content = load_file(os.path.join(base_path, 'script.js'))

# Bundle them into one HTML string for Streamlit components
# We replace the external links with inline styles and scripts
full_html = html_content.replace(
    '<link rel="stylesheet" href="styles.css">',
    f'<style>{css_content}</style>'
).replace(
    '<script src="script.js"></script>',
    f'<script>{js_content}</script>'
)

# CSS to make the component fill the screen in Streamlit
st.markdown("""
    <style>
    .main > div {
        padding: 0;
        margin: 0;
        max-width: 100%;
    }
    iframe {
        width: 100%;
        height: 100vh;
        border: none;
    }
    #MainMenu {visibility: hidden;}
    footer {visibility: hidden;}
    header {visibility: hidden;}
    </style>
    """, unsafe_allow_html=True)

# Render the game
components.html(full_html, height=1000, scrolling=True)
