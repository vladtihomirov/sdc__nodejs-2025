const http = require('http');

const PORT = 3000;

const server = http.createServer((req, res) => {
    let headersHtml = '';
    for (const [key, value] of Object.entries(req.headers)) {
        headersHtml += `<li><strong>${key}:</strong> ${value}</li>`;
    }

    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Request Details</title>
</head>
<body>
        <h1>Request Details</h1>
        <div class="detail">
            <b>HTTP Method:</b> ${req.method}
        </div>
        <div class="detail">
            <b>URL:</b> ${req.url}
        </div>
        <div class="detail">
            <b>HTTP Version:</b> ${req.httpVersion}
        </div>
        <div class="detail">
            <b>Host:</b> ${req.headers.host}
        </div>
        <div class="detail">
            <h3>Request Headers:</h3>
            <ul>
                ${headersHtml}
            </ul>
        </div>
</body>
</html>
    `;

    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(html);
});

server.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});

