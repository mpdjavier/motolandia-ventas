
let tokenClient;
let savedAccessToken = null;

/**
 * Initialize the Google OAuth 2.0 Token Client.
 * @param {string} clientId - The Google Cloud OAuth 2.0 Client ID.
 */
export const initGoogleAuth = (clientId) => {
    if (!window.google) {
        console.error("Google Identity Services script not loaded.");
        return;
    }

    tokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope: 'https://www.googleapis.com/auth/spreadsheets',
        callback: (tokenResponse) => {
            if (tokenResponse && tokenResponse.access_token) {
                savedAccessToken = tokenResponse.access_token;
                console.log("Access token received");
            }
        },
    });
};

/**
 * Request an access token.
 * Returns a promise that resolves with the access token.
 */
const getAccessToken = () => {
    return new Promise((resolve, reject) => {
        if (!tokenClient) {
            reject(new Error("Google Auth not initialized. Please provide a Client ID."));
            return;
        }

        // Check if we have a valid token (simple check, ideally check expiry)
        // For simplicity, we'll request a new one if we don't have one or just force request if needed.
        // The GIS library handles some caching, but let's be explicit.

        // Override callback for this specific request to handle the promise
        tokenClient.callback = (tokenResponse) => {
            if (tokenResponse.error) {
                reject(tokenResponse);
            } else {
                savedAccessToken = tokenResponse.access_token;
                resolve(savedAccessToken);
            }
        };

        // Request token (triggers popup if needed)
        tokenClient.requestAccessToken({ prompt: '' }); // '' will try to use existing session, 'consent' forces prompt
    });
};

/**
 * Save data to a new Google Sheet.
 * @param {Array} data - The data array (same format as for Excel).
 * @param {string} filename - The title for the new spreadsheet.
 */
export const saveToGoogleSheets = async (data, filename = "Motolandia Export") => {
    try {
        const accessToken = await getAccessToken();

        // 1. Create Spreadsheet
        const createResponse = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                properties: {
                    title: filename
                }
            })
        });

        if (!createResponse.ok) {
            throw new Error(`Failed to create spreadsheet: ${createResponse.statusText}`);
        }

        const spreadsheet = await createResponse.json();
        const spreadsheetId = spreadsheet.spreadsheetId;

        // 2. Prepare Data
        // Matches the Excel format: [Code, Formula1, Formula2, Formula3, Date, ImageDesc]
        const values = [
            [
                'Código del Artículo',
                'Precio Stock (Formula)',
                'Descripción Ventas (Formula)',
                'Precio Ventas (Formula)',
                'Fecha',
                'Descripción Imagen (Comparación)'
            ]
        ];

        data.forEach((item, index) => {
            const rowNum = index + 2;
            // Replicate logic from excelGenerator
            let dateStr = item.date;
            try {
                const d = new Date(item.date);
                if (!isNaN(d.getTime())) {
                    const mm = String(d.getMonth() + 1).padStart(2, '0');
                    const dd = String(d.getDate()).padStart(2, '0');
                    const yyyy = d.getFullYear();
                    dateStr = `${mm}/${dd}/${yyyy}`;
                }
            } catch (e) {
                console.warn("Date parsing error", e);
            }

            // Add row
            values.push([
                item.code,
                `=IFERROR(VLOOKUP(VALUE(A${rowNum}),'https://d.docs.live.net/1AB7B71488C8E3CA/[Stock.xlsx]Precios'!$D$1:$E$10496,2,0),A${rowNum})`,
                `=VLOOKUP(VALUE(B${rowNum}),'https://d.docs.live.net/1AB7B71488C8E3CA/[Stock.xlsx]Ventas'!$A$3:$B$12370,2,0)`,
                `=VLOOKUP(VALUE(B${rowNum}),'https://d.docs.live.net/1AB7B71488C8E3CA/[Stock.xlsx]Ventas'!$A$3:$E$12367,5,0)`,
                dateStr,
                item.description || ''
            ]);
        });

        // 3. Append Data
        const range = 'Sheet1!A1';
        const appendResponse = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${range}:append?valueInputOption=USER_ENTERED`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                values: values
            })
        });

        if (!appendResponse.ok) {
            throw new Error(`Failed to append data: ${appendResponse.statusText}`);
        }

        // 4. Open Sheet
        window.open(spreadsheet.spreadsheetUrl, '_blank');

        return spreadsheet.spreadsheetUrl;

    } catch (error) {
        console.error("Error saving to Google Sheets:", error);
        throw error;
    }
};
