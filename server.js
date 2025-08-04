const express = require('express');
const { exec } = require('child_process');
const fs = require('fs');
const app = express();
const port = 3000;
const CONFIG_FILE = 'commands.json';

app.use(express.static('.'));
app.use(express.json());

// Get current button config
app.get('/config', (req, res) => {
    try {
        const config = JSON.parse(fs.readFileSync(CONFIG_FILE));
        res.json(config);
    } catch (err) {
        res.status(500).json({ error: 'Failed to load config' });
    }
});

// Save new button config
app.post('/config', (req, res) => {
    try {
        fs.writeFileSync(CONFIG_FILE, JSON.stringify(req.body, null, 2));
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: 'Failed to save config' });
    }
});

app.post('/run', (req, res) => {
    const { command } = req.body;
    if (!command) {
        return res.status(400).json({ error: 'No command provided' });
    }

    exec(command, (error, stdout, stderr) => {
        if (error) {
            return res.json({ output: `Error: ${error.message}` });
        }
        if (stderr) {
            return res.json({ output: stderr });
        }
        // Preserve ANSI color codes and convert newlines
        res.json({ output: stdout.replace(/\n/g, '<br>')
            .replace(/\x1b\[(\d+)m/g, '<span class="color-$1">') });
    });
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
