// Используем публичный API Binance для пары Bitcoin/Евро (он надежнее)
const API_URL = "https://api.binance.com/api/v3/ticker/price?symbol=BTCEUR";
const WEBHOOK = process.env.DISCORD_WEBHOOK;

async function sendBitcoinPrice() {
    try {
        if (!WEBHOOK) {
            console.log("[ERROR] service=btc-bot Не найден DISCORD_WEBHOOK.");
            return;
        }

        console.log("👉 Этап 1: Стучимся к API Binance...");
        
        // Добавляем заголовки (User-Agent), чтобы притвориться обычным браузером
        const response = await fetch(API_URL, {
            headers: {
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
            }
        });
        
        if (!response.ok) throw new Error(`API error: ${response.status}`);
        
        const data = await response.json();
        
        // Binance отдает цену в виде строки, поэтому превращаем её в число
        const price = parseFloat(data.price);
        const formattedPrice = price.toFixed(2);
        console.log(`✅ Курс получен: ${formattedPrice} EUR`);
        
        const msg = { content: `🚀 Текущий курс BTC: ${formattedPrice} EUR` };
        
        console.log("👉 Этап 2: Отправляем сообщение в Discord...");
        const discordResponse = await fetch(WEBHOOK, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(msg)
        });

        if (discordResponse.ok) {
            console.log("[INFO] service=btc-bot Сообщение успешно отправлено!");
        } else {
            console.log(`[ERROR] Ошибка Discord: ${discordResponse.status}`);
        }

    } catch (error) {
        console.log(`[ERROR] Ошибка выполнения: ${error.message}`);
    }
}

sendBitcoinPrice();