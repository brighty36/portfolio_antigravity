// project.js
document.addEventListener('DOMContentLoaded', async () => {
    const container = document.getElementById('project-container');
    
    // Get the project ID from the URL parameters
    const params = new URLSearchParams(window.location.search);
    const projectId = parseInt(params.get('id'));
  
    if (!projectId) {
      container.innerHTML = '<p>Project not found. Return to <a href="/index.html">home</a>.</p>';
      return;
    }
  
    try {
      const response = await fetch('/data/projects.json');
      if (!response.ok) throw new Error('Network error');
      
      const projects = await response.json();
      const project = projects.find(p => p.id === projectId);
  
      if (!project) {
        container.innerHTML = '<p>Project not found. Return to <a href="/index.html">home</a>.</p>';
        return;
      }
  
      let imageUrl = '';
      if (project.attachments && project.attachments.length > 0) {
        const localPath = project.attachments[0].url.split('/').pop();
        imageUrl = `<img class="project-detail-img" src="/media/${localPath}" alt="${project.title}">`;
      }
  
      const dateStr = new Date(project.date).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
  
      document.title = `${project.title} | James Bright`;
      
      container.innerHTML = `
        ${imageUrl}
        <h1>${project.title}</h1>
        <p style="color: var(--primary-color); font-weight: 600; margin-bottom: 2rem;">Published: ${dateStr}</p>
        <div class="project-content">
          ${project.content || 'No detailed content available for this project.'}
        </div>
      `;
  
    } catch (error) {
      console.error(error);
      container.innerHTML = '<p>Error loading project details.</p>';
    }
  });
