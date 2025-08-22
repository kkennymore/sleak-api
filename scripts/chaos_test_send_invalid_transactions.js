const axios = require('axios');

(async () => {
    for (let i = 0; i < 10; i++) {
        try {
            await axios.post('http://your-api-url/transaction', {
                user_id: null,
                amount: 'INVALID_AMOUNT',
                type: 'INVALID_TYPE'
            });
            console.log(`[ChaosTest] Sent invalid transaction ${i+1}`);
        } catch (err) {
            console.error('[ChaosTest] Error:', err.message);
        }
    }
})();
