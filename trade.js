// trade.js - Central database file for all trading data
// You can edit this file directly and changes will reflect on website

const TRADES_DATABASE = {
    // Metadata
    version: "1.0",
    lastUpdated: "2026-03-22T10:30:00.000Z",
    
    // Global settings
    globalLot: 1,
    
    // All trades stored here
    trades: [
        // Example trades (you can edit these directly)
        {
            id: 1742659200000,
            date: "2026-03-22",
            points: 46,
            lotUsed: 1,
            notes: "Morning momentum trade",
            pnlRupee: 2300
        },
        {
            id: 1742572800000,
            date: "2026-03-21",
            points: -12,
            lotUsed: 2,
            notes: "False breakout",
            pnlRupee: -1200
        },
        {
            id: 1742486400000,
            date: "2026-03-20",
            points: 32,
            lotUsed: 1,
            notes: "Range breakout",
            pnlRupee: 1600
        }
    ]
};

// Export for use in HTML
if (typeof module !== 'undefined' && module.exports) {
    module.exports = TRADES_DATABASE;
}