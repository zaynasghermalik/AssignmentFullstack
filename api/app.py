from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
import requests
import feedparser
from weasyprint import HTML, CSS
from io import BytesIO
import os

app = Flask(__name__)
CORS(app)

@app.route('/api/github/repos/<username>', methods=['GET'])
def get_github_repos(username):
    """Fetch public GitHub repositories for a given username"""
    try:
        url = f'https://api.github.com/users/{username}/repos'
        params = {
            'sort': 'updated',
            'direction': 'desc',
            'per_page': 10
        }
        response = requests.get(url, params=params, timeout=10)
        
        if response.status_code == 404:
            return jsonify({'error': 'User not found'}), 404
        elif response.status_code != 200:
            return jsonify({'error': 'Failed to fetch repositories'}), response.status_code
        
        repos = response.json()
        
        # Filter and format the response
        formatted_repos = []
        for repo in repos:
            formatted_repos.append({
                'id': repo['id'],
                'name': repo['name'],
                'description': repo['description'],
                'html_url': repo['html_url'],
                'stargazers_count': repo['stargazers_count'],
                'language': repo['language'],
                'updated_at': repo['updated_at']
            })
        
        return jsonify(formatted_repos), 200
        
    except requests.exceptions.Timeout:
        return jsonify({'error': 'Request timeout'}), 504
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/medium/articles/<username>', methods=['GET'])
def get_medium_articles(username):
    """Fetch Medium articles for a given username using RSS feed"""
    try:
        # Remove @ if present
        username = username.lstrip('@')
        
        # Try the standard Medium RSS feed format
        feed_url = f'https://medium.com/feed/@{username}'
        
        feed = feedparser.parse(feed_url)
        
        if not feed.entries:
            return jsonify({'error': 'No articles found for this username'}), 404
        
        articles = []
        for entry in feed.entries[:10]:  # Get latest 10 articles
            articles.append({
                'title': entry.get('title', ''),
                'link': entry.get('link', ''),
                'pubDate': entry.get('published', ''),
                'description': entry.get('summary', ''),
                'guid': entry.get('id', entry.get('link', ''))
            })
        
        return jsonify(articles), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/export/pdf', methods=['POST'])
def export_pdf():
    """Generate PDF from resume data"""
    try:
        data = request.json
        resume_data = data.get('resumeData', {})
        
        # Generate HTML from resume data
        html_content = generate_resume_html(resume_data)
        
        # Generate PDF
        pdf_file = BytesIO()
        HTML(string=html_content).write_pdf(
            pdf_file,
            stylesheets=[CSS(string=get_pdf_styles(resume_data.get('theme', 'classic')))]
        )
        pdf_file.seek(0)
        
        return send_file(
            pdf_file,
            mimetype='application/pdf',
            as_attachment=True,
            download_name=f'resume-{resume_data.get("personalInfo", {}).get("name", "export")}.pdf'
        )
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


def generate_resume_html(resume_data):
    """Generate HTML content for PDF export"""
    personal_info = resume_data.get('personalInfo', {})
    sections = resume_data.get('sections', [])
    theme = resume_data.get('theme', 'classic')
    
    # Sort sections by order
    sections.sort(key=lambda x: x.get('order', 0))
    
    html = f'''
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <title>Resume - {personal_info.get('name', 'Resume')}</title>
    </head>
    <body>
        <div class="resume-container">
            <header class="resume-header">
                <h1>{personal_info.get('name', '')}</h1>
                <p class="title">{personal_info.get('title', '')}</p>
            </header>
    '''
    
    for section in sections:
        section_type = section.get('type')
        
        if section_type == 'about':
            html += f'''
            <section class="about-section">
                <h2>About Me</h2>
                <p>{section.get('content', '')}</p>
            </section>
            '''
        
        elif section_type == 'experience':
            html += '<section class="experience-section"><h2>Experience</h2>'
            for entry in section.get('entries', []):
                end_date = 'Present' if entry.get('current') else entry.get('endDate', '')
                html += f'''
                <div class="experience-entry">
                    <div class="entry-header">
                        <h3>{entry.get('role', '')}</h3>
                        <span class="dates">{entry.get('startDate', '')} - {end_date}</span>
                    </div>
                    <p class="company">{entry.get('company', '')}</p>
                    <p class="description">{entry.get('description', '')}</p>
                </div>
                '''
            html += '</section>'
        
        elif section_type == 'projects':
            html += '<section class="projects-section"><h2>Projects</h2>'
            for repo in section.get('repositories', [])[:6]:
                html += f'''
                <div class="project-entry">
                    <h3>{repo.get('name', '')}</h3>
                    <p class="description">{repo.get('description', '') or 'No description'}</p>
                    <p class="meta">
                        <span>{repo.get('language', 'N/A')}</span> • 
                        <span>⭐ {repo.get('stargazers_count', 0)}</span>
                    </p>
                </div>
                '''
            html += '</section>'
        
        elif section_type == 'articles':
            html += '<section class="articles-section"><h2>Articles</h2>'
            for article in section.get('articles', [])[:5]:
                html += f'''
                <div class="article-entry">
                    <h3>{article.get('title', '')}</h3>
                    <p class="date">{article.get('pubDate', '')}</p>
                </div>
                '''
            html += '</section>'
        
        elif section_type == 'contact':
            info = section.get('info', {})
            html += '<section class="contact-section"><h2>Contact</h2><ul>'
            if info.get('email'):
                html += f'<li>Email: {info["email"]}</li>'
            if info.get('phone'):
                html += f'<li>Phone: {info["phone"]}</li>'
            if info.get('linkedin'):
                html += f'<li>LinkedIn: {info["linkedin"]}</li>'
            if info.get('github'):
                html += f'<li>GitHub: {info["github"]}</li>'
            if info.get('website'):
                html += f'<li>Website: {info["website"]}</li>'
            html += '</ul></section>'
    
    html += '''
        </div>
    </body>
    </html>
    '''
    
    return html


def get_pdf_styles(theme):
    """Get CSS styles for PDF based on theme"""
    
    # Classic Professional theme colors
    if theme == 'classic':
        primary_color = '#1E3A8A'
        accent_color = '#38BDF8'
        font_family = 'Georgia, serif'
        body_font = 'Arial, sans-serif'
    else:  # Modern Minimal theme
        primary_color = '#374151'
        accent_color = '#84CC16'
        font_family = 'Arial, sans-serif'
        body_font = 'Arial, sans-serif'
    
    return f'''
    @page {{
        size: A4;
        margin: 2cm;
    }}
    
    body {{
        font-family: {body_font};
        color: #1a1a1a;
        line-height: 1.6;
        margin: 0;
        padding: 0;
    }}
    
    .resume-container {{
        max-width: 800px;
        margin: 0 auto;
    }}
    
    .resume-header {{
        text-align: center;
        padding-bottom: 20px;
        border-bottom: 2px solid {primary_color};
        margin-bottom: 30px;
    }}
    
    .resume-header h1 {{
        font-family: {font_family};
        color: {primary_color};
        margin: 0 0 10px 0;
        font-size: 32px;
        font-weight: bold;
    }}
    
    .resume-header .title {{
        color: {accent_color};
        font-size: 18px;
        margin: 0;
    }}
    
    section {{
        margin-bottom: 30px;
        page-break-inside: avoid;
    }}
    
    h2 {{
        font-family: {font_family};
        color: {primary_color};
        font-size: 22px;
        margin: 0 0 15px 0;
        padding-bottom: 5px;
        border-bottom: 1px solid #e5e5e5;
    }}
    
    h3 {{
        color: {primary_color};
        font-size: 16px;
        margin: 0 0 5px 0;
        font-weight: 600;
    }}
    
    .about-section p {{
        white-space: pre-wrap;
        margin: 0;
    }}
    
    .experience-entry {{
        margin-bottom: 20px;
        padding-left: 15px;
        border-left: 3px solid {accent_color};
    }}
    
    .entry-header {{
        display: flex;
        justify-content: space-between;
        align-items: baseline;
    }}
    
    .dates {{
        color: #666;
        font-size: 14px;
        white-space: nowrap;
    }}
    
    .company {{
        color: #555;
        margin: 5px 0;
        font-style: italic;
    }}
    
    .description {{
        margin: 10px 0 0 0;
        white-space: pre-wrap;
    }}
    
    .project-entry {{
        margin-bottom: 15px;
    }}
    
    .project-entry .description {{
        margin: 5px 0;
        color: #555;
    }}
    
    .project-entry .meta {{
        color: #666;
        font-size: 14px;
        margin: 5px 0 0 0;
    }}
    
    .article-entry {{
        margin-bottom: 15px;
        padding-left: 15px;
        border-left: 3px solid {accent_color};
    }}
    
    .article-entry .date {{
        color: #666;
        font-size: 14px;
        margin: 5px 0 0 0;
    }}
    
    .contact-section ul {{
        list-style: none;
        padding: 0;
        margin: 0;
    }}
    
    .contact-section li {{
        margin: 8px 0;
        color: #555;
    }}
    '''


if __name__ == '__main__':
    port = int(os.environ.get('FLASK_PORT', 5001))
    app.run(host='0.0.0.0', port=port, debug=True)
