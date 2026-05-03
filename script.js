document.getElementById('fileInput').addEventListener('change', function(event) {

    const file = event.target.files[0];
    const reader = new FileReader();

    reader.onload = function(e) {

        const text = e.target.result;
        const rows = text.split('\n').slice(1);

        let vendorLead = {};
        let materialStock = {};
        let materialCost = {};

        rows.forEach(row => {
            const cols = row.split(',');
            if (cols.length < 7) return;

            let material = cols[1];
            let vendor = cols[2];
            let price = parseFloat(cols[4]);
            let lead = parseFloat(cols[5]);
            let stock = parseFloat(cols[6]);

            // Vendor Lead
            if (!vendorLead[vendor]) vendorLead[vendor] = [];
            vendorLead[vendor].push(lead);

            // Stock (take minimum for safety)
            if (!materialStock[material]) materialStock[material] = stock;
            else materialStock[material] = Math.min(materialStock[material], stock);

            // Cost (store all prices)
            if (!materialCost[material]) materialCost[material] = [];
            materialCost[material].push(price);
        });

        // Calculate overall average cost
        let allPrices = [];
        Object.values(materialCost).forEach(arr => allPrices.push(...arr));
        let avgCost = allPrices.reduce((a,b)=>a+b,0) / allPrices.length;

        let output = "<b>VENDOR STATUS:</b><br>";

        // ✅ Vendor Classification (3 levels)
        for (let v in vendorLead) {
            let avg = vendorLead[v].reduce((a,b)=>a+b,0) / vendorLead[v].length;

            if (avg <= 8) {
                output += "🟢 " + v + " – Good Lead Time (" + avg.toFixed(2) + " days)<br>";
            } 
            else if (avg <= 10) {
                output += "🟡 " + v + " – Moderate (" + avg.toFixed(2) + " days)<br>";
            } 
            else {
                output += "🔴 " + v + " – High Delay (" + avg.toFixed(2) + " days)<br>";
            }
        }

        // ✅ Stock Classification
        let lowStock = [];
        let okStock = [];

        for (let m in materialStock) {
            if (materialStock[m] < 50) lowStock.push(m);
            else okStock.push(m);
        }

        output += "<br><b>STOCK STATUS:</b><br>";
        output += "🔴 Low Stock: " + lowStock.join(", ") + "<br>";
        output += "🟢 Sufficient Stock: " + okStock.join(", ") + "<br>";

        // ✅ Cost Classification
        let highCost = [];
        let normalCost = [];

        for (let m in materialCost) {
            let avg = materialCost[m].reduce((a,b)=>a+b,0) / materialCost[m].length;

            if (avg > avgCost) highCost.push(m);
            else normalCost.push(m);
        }

        output += "<br><b>COST STATUS:</b><br>";
        output += "🟡 High Cost: " + highCost.join(", ") + "<br>";
        output += "🟢 Normal Cost: " + normalCost.join(", ");

        document.getElementById("output").innerHTML = output;

    };

    reader.readAsText(file);
});