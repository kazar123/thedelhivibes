# Booking Sheet aur Admin kaise jodein

Yeh ek hi baar karna hai. Computer par karo, business wale Google account se (`thedelhivibes0@gmail.com`).

## Step 1: Sheet banao
1. https://sheets.new kholo aur naam rakho: `Delhi Vibes Bookings`.
2. Is Sheet ko kisi ke saath share **mat** karo. Isme customers ke number honge.

## Step 2: Code daalo
1. Sheet mein **Extensions > Apps Script** kholo.
2. `Code.gs` mein jo likha hai use hatao aur [google-sheet/Code.gs](google-sheet/Code.gs) ka poora code paste karo.
3. **+ > HTML** dabao, naam `Admin` rakho (sirf `Admin`, `.html` mat likhna). Usme [google-sheet/Admin.html](google-sheet/Admin.html) ka poora code paste karo.
4. Save karo.

## Step 3: Setup chalao
1. Upar function ki list mein **setup** chuno aur **Run** dabao.
2. Google permission maangega. Yeh aapki apni script hai: yeh Sheet mein booking likhti hai aur aapko email bhejti hai.
3. "Google hasn't verified this app" dikhe to **Advanced > Go to ... ** dabao. Yeh isliye aata hai kyunki script aapne khud banayi hai.
4. Sheet mein **Bookings** naam ka tab ban jayega.

## Step 4: Do link banao
**Link 1, visitors ki booking ke liye**
1. **Deploy > New deployment > Web app**
2. Execute as: **Me**
3. Who has access: **Anyone**
4. Deploy karo aur `/exec` wala link copy karo.

**Link 2, sirf aapke admin ke liye**
1. Phir se **Deploy > New deployment > Web app**
2. Execute as: **Me**
3. Who has access: **Only myself**
4. Deploy karo aur yeh doosra `/exec` link copy karo.

## Step 5: Website se jodo
Dono link `src/config.json` mein daalo: pehla `bookingUrl` mein, doosra `adminUrl` mein. Phir commit aur push karo.

## Payment
Razorpay account banne ke baad **Payment Page** banao, usme "Booking ID" ka box rakho, aur uska link `paymentUrl` mein daalo.
Payment aaya ya nahi, yeh Razorpay dashboard mein dekho, phir admin mein Payment badlo. Yeh apne aap nahi badalta.

## Code baad mein badle to
**Deploy > Manage deployments** mein dono deployment ko edit karke **New version** chuno. Isse link wahi rehta hai.
