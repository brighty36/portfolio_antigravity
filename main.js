// main.js
document.addEventListener('DOMContentLoaded', async () => {
  const projectGrid = document.getElementById('project-grid');

  try {
    // Attempt to load projects from the migrated JSON
    const response = await fetch('/data/projects.json');
    if (!response.ok) throw new Error('Network response was not ok');
    
    let projects = await response.json();
    
    // Filter to only true projects/posts, ignore empty ones if needed
    projects = projects.filter(p => p.type === 'post' || p.type === 'page');

    if (projects.length === 0) {
      projectGrid.innerHTML = '<p>No projects found. Please add some.</p>';
      return;
    }

    // Sort by date descending
    projects.sort((a, b) => new Date(b.date) - new Date(a.date));

    projectGrid.innerHTML = ''; // Clear loading/empty text

    projects.forEach(project => {
      // Find a featured image if it exists in attachments
      let imageUrl = null;
      if (project.attachments && project.attachments.length > 0) {
        // Just grab the first attachment for now
        // A real WP export often pairs _thumbnail_id meta, but this is a simple parse
        const localPath = project.attachments[0].url.split('/').pop();
        // Point to our local media folder
        imageUrl = `/media/${localPath}`;
      } else {
        // Fallback local image if missing
        imageUrl = `/media/Site logo - basic.png`; 
      }
      
      const card = document.createElement('div');
      card.className = 'project-card';
      
      // Clean HTML from description for excerpt
      const cleanDesc = project.content ? project.content.replace(/<[^>]*>?/gm, '').substring(0, 150) + '...' : 'No description available.';
      const dateStr = new Date(project.date).toLocaleDateString(undefined, { year: 'numeric', month: 'short' });

      // Build card inner HTML
      card.innerHTML = `
        <img class="project-img" src="${imageUrl}" alt="${project.title}" onerror="this.src='./public/media/Site logo - basic.png'">
        <div class="project-date">${dateStr}</div>
        <h3 class="project-title">${project.title}</h3>
        <p class="project-desc">${cleanDesc}</p>
        <a href="/project.html?id=${project.id}" class="btn-secondary">Read More</a>
      `;
      
      projectGrid.appendChild(card);
    });

  } catch (error) {
    console.error('Error loading projects:', error);
    projectGrid.innerHTML = '<p>Unable to load projects at this time.</p>';
  }
});
