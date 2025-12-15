const http = require('http');

function testAPI(endpoint) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 3000,
            path: endpoint,
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        };
        
        const req = http.request(options, (res) => {
            let data = '';
            
            res.on('data', (chunk) => {
                data += chunk;
            });
            
            res.on('end', () => {
                console.log(`\n=== TEST ${endpoint} ===`);
                console.log('Status:', res.statusCode);
                console.log('Headers:', res.headers);
                
                try {
                    const json = JSON.parse(data);
                    console.log('Response:', JSON.stringify(json, null, 2));
                    resolve(json);
                } catch (e) {
                    console.log('Response (raw):', data);
                    reject(new Error('Invalid JSON: ' + e.message));
                }
            });
        });
        
        req.on('error', (error) => {
            console.error(`❌ Erreur avec ${endpoint}:`, error.message);
            reject(error);
        });
        
        req.end();
    });
}

async function runTests() {
    console.log('🚀 Lancement des tests API...\n');
    
    try {
        await testAPI('/api/debug/employees');
        await testAPI('/api/employees');
        await testAPI('/api/employees/stats');
        await testAPI('/api/produits');
    } catch (error) {
        console.error('Test échoué:', error.message);
    }
}

runTests();