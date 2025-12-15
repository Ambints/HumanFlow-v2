const app = require('./src/app');
const port = 3000;

app.listen(port, () => {
    console.log(`🚀 Server running on http://localhost:${port}`);
    console.log('📊 Endpoints disponibles:');
    console.log('  - GET  /api/debug/employees');
    console.log('  - GET  /api/employees');
    console.log('  - GET  /api/employees/stats');
    console.log('  - POST /api/register');
    console.log('  - POST /api/login');
});