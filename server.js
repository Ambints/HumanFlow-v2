// HumanFlow-v2/server.js
const app = require('./src/app');
const port = 3000;

app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
    console.log('Système d\'authentification activé (POST /api/register et /api/login)');
});