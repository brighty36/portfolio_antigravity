import fs from 'fs';
import { XMLParser } from 'fast-xml-parser';

// Read the XML file
const xmlData = fs.readFileSync('./jamesbrightcv.WordPress.2026-04-02.xml', 'utf8');

// Parse the XML
const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: "@_"
});
const jsonObj = parser.parse(xmlData);

const items = jsonObj.rss.channel.item;
const posts = [];
const attachments = [];

items.forEach(item => {
    const postType = item['wp:post_type'];
    const title = item.title;
    const desc = item.description || item['content:encoded'] || item['excerpt:encoded'] || '';
    const date = item['wp:post_date'];

    if (postType === 'post' || postType === 'page') {
        // Find if an attachment belongs to this post
        posts.push({
            id: item['wp:post_id'],
            title: typeof title === 'string' ? title : 'Untitled',
            content: typeof desc === 'string' ? desc : '',
            date: date,
            type: postType
        });
    } else if (postType === 'attachment') {
        const url = item['wp:attachment_url'];
        const parentId = item['wp:post_parent'];
        attachments.push({
            id: item['wp:post_id'],
            parentId: parentId,
            url: url,
            title: title
        });
    }
});

// Map attachments to posts
posts.forEach(post => {
    post.attachments = attachments.filter(att => att.parentId === post.id);
});

// Create data directory if it doesn't exist
if (!fs.existsSync('./data')) {
    fs.mkdirSync('./data');
}

fs.writeFileSync('./data/projects.json', JSON.stringify(posts, null, 2));

console.log(`Successfully migrated ${posts.length} posts and ${attachments.length} attachments to projects.json.`);
