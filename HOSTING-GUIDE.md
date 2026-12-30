# Website live kaise karein: GitHub + Render

GitHub par website ki files rehti hain. Render wahan se files uthakar website live karta hai.

## Step 1: GitHub par khaali repository banao
1. https://github.com/new kholo (account na ho to pehle bana lo).
2. Repository name: `thedelhivibes`
3. README, .gitignore, license kuch bhi add **mat** karo.
4. **Create repository** dabao aur uska link copy karo.

## Step 2: Files GitHub par bhejo
Terminal mein (`YOUR-USERNAME` ki jagah apna GitHub username):

```powershell
git remote add origin https://github.com/YOUR-USERNAME/thedelhivibes.git
```

```powershell
git push -u origin main
```

Pehli baar GitHub login ki window khul sakti hai. Login khud karna.

## Step 3: Render par live karo
1. https://dashboard.render.com par GitHub se sign up / login karo.
2. **New > Static Site** choose karo aur `thedelhivibes` repository connect karo.
3. Yeh bharo:
   - Branch: `main`
   - Build Command: `node build.js`
   - Publish Directory: `site`
4. **Deploy Static Site** dabao. Aapko `.onrender.com` wala link milega.

## Baad mein change karna ho
`src/pages/` mein text badlo, phir commit aur push karo. Render har push par website khud update karta hai.

## Apna domain (jaise thedelhivibes.in)
1. Domain kisi seller se khareedo. Pehle **renewal price** dekh lena.
2. Render mein site ki **Settings** mein custom domain add karo, aur jo DNS records dikhen woh domain seller ki website par daalo. HTTPS free hai.
3. Render ke **Environment** mein `SITE_URL` naam se apna poora domain daalo (jaise `https://thedelhivibes.in`) aur dobara deploy karo. Isse sitemap aur Google wale links sahi domain dikhate hain.

## Google par dikhne ke liye
1. https://search.google.com/search-console par site add karo aur `sitemap.xml` submit karo.
2. https://business.google.com par Google Business Profile banao.

## Contact form
Form bharne par WhatsApp khulta hai, message pehle se likha hota hai, aur visitor ko bas send dabana hota hai.

## Computer par preview
`node build.js`, phir `node serve.js`, phir http://localhost:8080
