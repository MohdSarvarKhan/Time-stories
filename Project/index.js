const express = require('express');
const https = require('https');

const app = express();
const PORT = process.env.PORT || 3002;


const fetchTimeStories = (callback) => {
    const url = 'https://time.com';
    https.get(url, (res) => {
        let html = '';
        res.on('data', (chunk) => {
            html += chunk;
        });
        res.on('end', () => {
            try {
                const stories = [];
                
                const storyRegex = /<a[^>]+href="([^"]+)"[^>]*>(.*?)<\/a>/g;
                let match;

                while ((match = storyRegex.exec(html)) !== null && stories.length < 6) {
                    let link = match[1];
                    let title = match[2].replace(/<[^>]+>/g, '').trim();

                    
                    if (title && link.startsWith('/')) {
                        stories.push({
                            title,
                            link: "https://time.com" + link
                        });
                    }
                }

                callback(null, stories);
            } catch (error) {
                callback(error, null);
            }
        });
    }).on('error', (err) => {
        callback(err, null);
    });
};


app.get('/getTimeStories', (req, res) => {
    fetchTimeStories((err, stories) => {
        if (err || stories.length === 0) {
            return res.status(500).json({ error: 'Failed to fetch or parse stories.' });
        }
        
        res.json(stories);
    });
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
