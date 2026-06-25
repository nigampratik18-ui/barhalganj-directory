# Barhalganj Directory — Setup Guide (Final — All Phases + Major Updates)

Single README — sab kuch combined setup. Step by step follow karo.

---

## Ab tak kya bana hai

- **Phase 1:** Project setup + Firebase connection
- **Phase 2-3:** Shop Owner Panel — Dashboard, Manage Shop, Manage Products, Manage Offers
- **Phase 4:** Public Website — Homepage, Shop Listing, Shop Details
- **Phase 5:** Admin Panel — Shop Approvals, All Shops Management, Shop Owner Management, Analytics

**Major Updates:**
1. **Image Upload + URL** — har image field mein upload ya direct URL paste, dono option
2. **Home Delivery** — Manage Shop mein toggle, homepage pe alag section, listing page pe filter
3. **Predefined Catalog** — har category ki sub-categories + "Quick Add" sample products
4. **UI Overhaul** — colorful, modern design
5. **Email + Password Login (naya)** — registration mein password banate ho, login email+password se hota hai (OTP nahi chahiye baar baar), aur **Forgot Password** flow (email → OTP → naya password set karo)

---

## STEP 1 — Firebase Project Check

1. [Firebase Console](https://console.firebase.google.com) → apna project (`barhalganj-directory-up53`)
2. **Build → Firestore Database** → bana hua hona chahiye
3. **Build → Storage** → bana hua hona chahiye

---

## STEP 2 — Backend Setup (`server` folder)

### 2.1 — Service Account Key
1. Firebase Console → ⚙️ **Project Settings** → **Service Accounts** → **"Generate New Private Key"**
2. Downloaded JSON file `server` folder mein daal do, naam badal kar **`serviceAccountKey.json`** rakho

### 2.2 — Install + `.env`
```bash
cd server
npm install
cp .env.example .env
```

`.env` mein bharo:
```
PORT=5000
FIREBASE_STORAGE_BUCKET=barhalganj-directory-up53.firebasestorage.app
EMAIL_USER=apna_gmail@gmail.com
EMAIL_APP_PASSWORD=apna_16_digit_app_password
CLIENT_URL=http://localhost:5173
```

### 2.3 — Server chalao
```bash
npm run dev
```
Test: `http://localhost:5000/api/test-firebase`

---

## STEP 3 — Frontend Setup (`client` folder)

```bash
cd client
npm install
cp .env.example .env
npm run dev
```

---

## STEP 4 — Naya Auth System Samajh Lo (IMPORTANT)

**Registration:** ab form mein "Create Password" + "Confirm Password" fields bhi hain. OTP verify karne ke baad account banta hai is password ke saath.

**Login:** ab sirf **email + password** se hota hai — OTP nahi mangega. Fast login.

**Forgot Password:** Login page pe "Forgot Password?" link hai →
1. Email daalo → OTP tumhare Gmail pe jayega
2. OTP + naya password (aur confirm) daalo → Reset Password
3. Ab naye password se login karo

⚠️ **Note:** Agar koi PURANA account (password-system se pehle ka, agar tha) login try kare bina password ke, usse error milega "no password set, use Forgot Password" — wo Forgot Password flow se naya password bana sakta hai.

---

## STEP 5 — Admin Account Banao

1. Website pe **ek normal account register karo** ("List Your Shop" se, apna admin-banne-wala email use karo)
2. Firebase Console → **Firestore Database** → `users` collection → apna user document dhundo
3. `role` field ko `"shopOwner"` se `"admin"` kar do → Save
4. Logout karke phir **Login** karo (email + password se) — ab Admin Panel dikhega

---

## STEP 6 — Sab Test Karo

1. **Register** → password set karo → OTP verify karo → Dashboard pe pahuncho
2. **Logout** → **Login** (email + password) → wapas Dashboard pe aao
3. **Forgot Password** try karo — Logout karke "Forgot Password?" pe click karo
4. **Manage Shop** → photo upload/URL, sub-category, home delivery toggle, location
5. **Manage Products** → Quick Add try karo
6. **Admin** (agar admin account hai) → Shop Approvals mein apni shop approve karo
7. **Public website** → Homepage, Home Delivery section, All Shops, Shop Details — sab check karo

---

## Agar Koi Problem Aaye

- **`serviceAccountKey.json not found`:** File `server` folder mein, naam exact check karo
- **Login fail ho raha hai "no password set":** Forgot Password se naya password bana lo
- **Admin Panel nahi dikh raha:** Firestore mein `role` field exactly `"admin"` (lowercase) check karo
- **Image upload fail:** "Paste URL" tab use kar lo workaround ke liye

Jo bhi error aaye, poora message copy karke bhej dena.
