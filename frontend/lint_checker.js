const fs = require('fs');

try {
    const rawData = fs.readFileSync('lint_final.json', 'utf16le'); // Try UTF-16LE first as PS often uses it
    const data = JSON.parse(rawData);
    data.forEach(f => {
        if (f.messages.length > 0) {
            console.log(f.filePath + ': ' + f.messages.length + ' errors');
            f.messages.forEach(m => {
                console.log('  ' + m.line + ':' + m.column + ' ' + m.message + ' (' + m.ruleId + ')');
            });
        }
    });
} catch (e1) {
    try {
        const rawData = fs.readFileSync('lint_final.json', 'utf8'); // Fallback to UTF-8
        const data = JSON.parse(rawData);
        data.forEach(f => {
            if (f.messages.length > 0) {
                console.log(f.filePath + ': ' + f.messages.length + ' errors');
                f.messages.forEach(m => {
                    console.log('  ' + m.line + ':' + m.column + ' ' + m.message + ' (' + m.ruleId + ')');
                });
            }
        });
    } catch (e2) {
        console.error('Failed to parse file:', e2.message);
    }
}
