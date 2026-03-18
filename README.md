# 🐾 PawPals — Anonymous Random Chat with Virtual Pet Avatars

PawPals เป็น Web Application สำหรับแชทแบบสุ่มกับคนแปลกหน้า (คล้าย Omegle) โดยผู้ใช้จะเลือก Character เป็นสุนัขหรือแมว แต่งตัว Character ด้วย Skin ต่างๆ และจับคู่แชทแบบ Real-time 1-on-1

## Tech Stack

| เทคโนโลยี | รายละเอียด |
|---|---|
| **Frontend** | Next.js 16 (App Router), React 19, Tailwind CSS 4, Zustand |
| **Backend** | Next.js API Routes, NextAuth v5 (Credentials) |
| **Database** | PostgreSQL + Prisma ORM |
| **Real-time** | Socket.IO (Standalone Server) |
| **Payment** | Stripe Checkout + Webhook |
| **Validation** | Zod |
| **Language** | TypeScript |

---

## สารบัญ (Table of Contents)

1. [Project Structure](#project-structure)
2. [Modes / Features หลัก](#modes--features-หลัก)
3. [ขั้นตอนการติดตั้ง (Setup)](#ขั้นตอนการติดตั้ง-setup)
4. [Environment Variables](#environment-variables)
5. [ระบบ Authentication](#ระบบ-authentication)
6. [ระบบ Chat & Matchmaking](#ระบบ-chat--matchmaking)
7. [ระบบ Shop & Stripe Payment](#ระบบ-shop--stripe-payment)
8. [ระบบ Character Customization](#ระบบ-character-customization)
9. [API Endpoints](#api-endpoints)
10. [Database Schema](#database-schema)
11. [Socket Events](#socket-events)
12. [State Management (Zustand Stores)](#state-management-zustand-stores)
13. [Seed Data](#seed-data)
14. [Scripts & Commands](#scripts--commands)
15. [Architecture Diagram](#architecture-diagram)

---

## Project Structure

```
pawpals-webapp/
├── prisma/
│   ├── schema.prisma          # Database schema (7 models)
│   └── seed.ts                # Seed data (14 shop items)
├── public/images/
│   ├── characters/            # Base character images (cat/, dog/)
│   └── skins/                 # Cosmetic item images (hats/, outfits/, shirts/)
├── socket-server/             # Standalone Socket.IO server
│   ├── Dockerfile
│   └── src/
│       ├── index.ts           # HTTP + Socket.IO setup
│       ├── authMiddleware.ts  # JWT verification for socket connections
│       ├── chatHandler.ts     # Chat event handlers
│       ├── matchmaking.ts     # In-memory matchmaking queue
│       └── types.ts           # TypeScript interfaces
├── src/
│   ├── middleware.ts           # Route protection (NextAuth)
│   ├── app/
│   │   ├── page.tsx            # Landing page
│   │   ├── (auth)/             # Auth pages (login, register)
│   │   ├── (main)/             # Protected pages (chat, shop, customize, inventory, profile)
│   │   └── api/                # REST API routes
│   ├── components/             # React components (character, chat, layout, shop, ui)
│   ├── hooks/                  # Custom hooks (useSocket)
│   ├── lib/                    # Utilities (auth, prisma, stripe, validators, constants)
│   ├── stores/                 # Zustand state stores
│   └── types/                  # TypeScript type definitions
├── package.json
├── next.config.ts
└── prisma.config.ts
```

---

## Modes / Features หลัก

PawPals มี **5 โหมดหลัก** (หน้า) ที่ผู้ใช้สามารถเข้าถึงได้หลังจาก Login/Register:

### 1. 💬 Chat Mode — แชทแบบสุ่ม

**เส้นทาง:** `/chat`

โหมดหลักของแอป — จับคู่แชทแบบสุ่มกับผู้ใช้คนอื่น

**มี 3 สถานะ (States):**

| สถานะ | รายละเอียด |
|---|---|
| **Idle** | หน้าเริ่มต้น — กดปุ่ม "Find a PawPal" เพื่อเข้าคิว |
| **Queuing** | กำลังรอจับคู่ — แสดง Animation + ปุ่ม Cancel |
| **Chatting / Matched** | จับคู่สำเร็จ — แสดง Chat UI เต็มรูปแบบ (Header, Messages, Input, Typing Indicator) |

**ฟีเจอร์ใน Chat:**
- ส่งข้อความ Real-time (max 2,000 ตัวอักษร)
- Typing Indicator — เห็นว่าคู่สนทนากำลังพิมพ์
- Skip Partner — จบแชทปัจจุบัน + เข้าคิวใหม่อัตโนมัติ
- End Chat — จบแชทและกลับสู่หน้า Idle
- Rate Limit: สูงสุด 30 ข้อความ/นาที

---

### 2. 🛒 Shop Mode — ร้านค้า Skin

**เส้นทาง:** `/shop`

เรียกดูและซื้อ Skin สำหรับ Character ผ่าน Stripe Payment

**ฟีเจอร์:**
- แสดง Item ทั้งหมดที่เข้ากันได้กับ Character ของผู้ใช้
- Filter ตาม Category: ALL / HAT / SHIRT / OUTFIT
- แสดง Rarity Badge สีต่างๆ (Common, Uncommon, Rare, Legendary)
- ระบุ Status "Owned" หากซื้อแล้ว
- กดซื้อ → Redirect ไป Stripe Checkout → กลับมาพร้อม Success Banner

**ระดับ Rarity & สี:**

| Rarity | สี | ช่วงราคา |
|---|---|---|
| Common | สีเทา (#9CA3AF) | $1.49 - $2.49 |
| Uncommon | สีเขียว (#10B981) | $3.49 - $4.99 |
| Rare | สีน้ำเงิน (#3B82F6) | $5.99 - $8.99 |
| Legendary | สีทอง (#F59E0B) | $9.99 - $14.99 |

---

### 3. 🎨 Customize Mode — แต่งตัว Character

**เส้นทาง:** `/customize`

จัดการ Equipment ของ Character

**ฟีเจอร์:**
- **ซ้าย:** แสดง Preview ของ Character แบบ Real-time พร้อมสรุป Equipment ปัจจุบัน
- **ขวา:** เลือก Slot (HAT / SHIRT / OUTFIT) → แสดง Item ที่เป็นเจ้าของ
- Equip/Unequip Item ได้ทันที
- อัพเดท Character Preview แบบ Real-time

**Equipment Slots:**

| Slot | ตำแหน่งแสดงผล |
|---|---|
| Hat | ด้านบนของ Character |
| Shirt | ด้านล่างของ Character |
| Outfit | ตรงกลาง Character |

---

### 4. 🎒 Inventory Mode — คลัง Item

**เส้นทาง:** `/inventory`

แสดง Item ทั้งหมดที่ผู้ใช้ซื้อแล้ว

**ฟีเจอร์:**
- แสดง Grid ของ Item ที่ซื้อแล้วทั้งหมด
- แต่ละ Item แสดง: รูป, ชื่อ, Rarity Badge, ราคาที่ซื้อ
- เชื่อมต่อกับหน้า Customize สำหรับ Equip Item

---

### 5. 👤 Profile Mode — โปรไฟล์

**เส้นทาง:** `/profile`

แสดงข้อมูลผู้ใช้

**ฟีเจอร์:**
- Character Viewer พร้อม Equipment ปัจจุบัน
- แสดง Username, Character Type (Dog/Cat)
- Guest Badge (ถ้าเป็น Guest User)
- วันที่สมัคร (Join Date)
- สถิติต่างๆ (Stats Cards)

---

## ขั้นตอนการติดตั้ง (Setup)

### Prerequisites

- **Node.js** >= 18
- **PostgreSQL** database
- **Stripe** account (สำหรับระบบร้านค้า)

### Step 1: Clone & Install Dependencies

```bash
# Clone the repository
git clone <repository-url>
cd pawpals-webapp

# Install Next.js app dependencies
npm install

# Install Socket server dependencies
cd socket-server
npm install
cd ..
```

### Step 2: ตั้งค่า Environment Variables

สร้างไฟล์ `.env` ที่ root ของ project:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/pawpals"

# NextAuth
AUTH_SECRET="your-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"

# Socket Auth (shared secret ระหว่าง Next.js กับ Socket server)
JWT_SECRET="your-jwt-secret-here"

# Stripe
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."

# Socket Server URL (สำหรับ Client)
NEXT_PUBLIC_SOCKET_URL="http://localhost:3001"
```

สร้างไฟล์ `.env` ใน `socket-server/`:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/pawpals"
JWT_SECRET="your-jwt-secret-here"
PORT=3001
CORS_ORIGIN="http://localhost:3000"
```

### Step 3: ตั้งค่า Database

```bash
# Push schema ไป Database
npm run db:push

# (หรือใช้ Migration)
npm run db:migrate

# Seed ข้อมูล Shop Items (14 รายการ)
npm run db:seed
```

### Step 4: รัน Development Server

```bash
# Terminal 1 — Next.js app (port 3000)
npm run dev

# Terminal 2 — Socket.IO server (port 3001)
npm run socket:dev
```

### Step 5: ตั้งค่า Stripe Webhook (Development)

```bash
# ใช้ Stripe CLI เพื่อ forward webhook events
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

เปิดเบราว์เซอร์ไปที่ http://localhost:3000

---

## Environment Variables

| ตัวแปร | ใช้โดย | คำอธิบาย | ค่า Default |
|---|---|---|---|
| `DATABASE_URL` | Prisma (ทั้ง 2 apps) | PostgreSQL connection string | — (จำเป็น) |
| `AUTH_SECRET` | NextAuth v5 | Secret สำหรับ sign session | — (จำเป็น) |
| `NEXTAUTH_URL` | NextAuth + Stripe | Base URL ของ app | — (จำเป็น) |
| `JWT_SECRET` | Next.js API + Socket server | Shared secret สำหรับ socket auth tokens | `"dev-secret-change-me"` |
| `STRIPE_SECRET_KEY` | Next.js API | Stripe API key (server-side) | — (จำเป็นสำหรับ Shop) |
| `STRIPE_WEBHOOK_SECRET` | Next.js API | Stripe webhook signature verification | — (จำเป็นสำหรับ Shop) |
| `NEXT_PUBLIC_SOCKET_URL` | Next.js Client | Socket.IO server URL | `http://localhost:3001` |
| `PORT` | Socket server | Port ของ Socket server | `3001` |
| `CORS_ORIGIN` | Socket server | Allowed CORS origin | `http://localhost:3000` |

---

## ระบบ Authentication

### ผู้ใช้ 2 ประเภท

| ประเภท | การสมัคร | ข้อมูลที่ต้องการ | isGuest |
|---|---|---|---|
| **Guest** | เลือก Username + Character Type | username, characterType | `true` |
| **Registered** | สมัครด้วย Username + Password | username, password, characterType | `false` |

### Flow การ Authentication

```
┌─────────────────┐
│   Landing Page   │
│    (page.tsx)     │
└────────┬─────────┘
         │
    ┌────┴────┐
    ▼         ▼
┌────────┐ ┌────────┐
│ Login  │ │Register│
│ /login │ │/register│
└───┬────┘ └───┬────┘
    │          │
    │ credentials        │ credentials (mode: "guest")
    │ (mode: "login")    │ + characterType
    ▼          ▼
┌─────────────────────────┐
│    NextAuth Authorize    │
│   (Credentials Provider) │
├─────────────────────────┤
│ mode="login"  → bcrypt   │
│                 compare   │
│ mode="guest"  → create   │
│                 User +    │
│                 Character │
└────────────┬────────────┘
             │
             ▼
┌─────────────────────────┐
│  JWT Session (userId,    │
│  username) → Protected   │
│  Routes                  │
└─────────────────────────┘
```

### Protected Routes

Middleware ป้องกันเส้นทางเหล่านี้ — redirect ไป `/login` ถ้ายังไม่ Login:
- `/chat/*`
- `/shop/*`
- `/customize/*`
- `/inventory/*`
- `/profile/*`

---

## ระบบ Chat & Matchmaking

### สถาปัตยกรรม

แยกเป็น 2 Process:
1. **Next.js App** (Port 3000) — UI + REST API
2. **Socket.IO Server** (Port 3001) — Real-time chat + Matchmaking

### Flow การเชื่อมต่อ

```
┌──────────┐     GET /api/chat/token      ┌──────────┐
│  Client  │ ──────────────────────────▶  │ Next.js  │
│ (Browser)│ ◀──────────────────────────  │  API     │
│          │     JWT (5 min expiry)       └──────────┘
│          │
│          │     Connect + auth: { token }
│          │ ──────────────────────────▶  ┌──────────────┐
│          │ ◀──────────────────────────  │ Socket.IO    │
│          │     WebSocket established    │ Server       │
└──────────┘                              │ (Port 3001)  │
                                          └──────┬───────┘
                                                 │
                                          ┌──────▼───────┐
                                          │  PostgreSQL   │
                                          │  (Sessions,   │
                                          │   Messages)   │
                                          └──────────────┘
```

### Matchmaking Flow

```
User A: join_queue ──▶ ┌─────────────────┐
                       │  In-Memory Queue │
User B: join_queue ──▶ │  (FIFO Match)   │
                       └────────┬────────┘
                                │ Match Found!
                    ┌───────────┴───────────┐
                    ▼                       ▼
              User A receives         User B receives
              "matched" event         "matched" event
              (partner info +         (partner info +
               sessionId)              sessionId)
```

- Matchmaking เป็นแบบ **FIFO** (First In, First Out) — ไม่มีการ filter ตาม Character Type
- Queue และ Active Chats เก็บใน **Memory** — ไม่ persist (รีสตาร์ท server = หาย)
- เมื่อ Match สำเร็จ → สร้าง `ChatSession` + `ChatParticipant` ใน Database

### Rate Limiting

- **30 ข้อความ / 60 วินาที** ต่อ user
- ข้อความสูงสุด **2,000 ตัวอักษร**

---

## ระบบ Shop & Stripe Payment

### Flow การซื้อ

```
┌──────────┐  POST /api/shop/checkout   ┌──────────┐
│  Client  │ ────────────────────────▶  │ Next.js  │
│          │                            │  API     │
│          │  ◀──── Stripe Checkout URL │          │
│          │                            └────┬─────┘
│          │                                 │
│  Redirect│                                 │ Create Stripe
│ ─────────┼──▶ ┌──────────────┐            │ Checkout Session
│          │    │    Stripe    │            │
│          │    │   Checkout   │ ◀──────────┘
│          │    │    Page      │
│          │    └──────┬───────┘
│          │           │ Payment Success
│          │  ◀────────┘ Redirect to /shop?purchased={itemId}
│          │
└──────────┘

                Meanwhile...

┌──────────────┐  checkout.session.completed  ┌──────────┐
│    Stripe    │ ──────────────────────────▶  │ Webhook  │
│   (Webhook)  │                              │ Handler  │
└──────────────┘                              └────┬─────┘
                                                   │
                                              Create Purchase
                                              record in DB
                                              (idempotent)
```

### Validation ก่อนซื้อ

1. Item มีอยู่จริงและ `isActive = true`
2. ผู้ใช้ยังไม่ได้ซื้อ Item นี้
3. Item เข้ากันได้กับ Character Type ของผู้ใช้

---

## ระบบ Character Customization

### Character Types

| Type | Emoji | Gradient |
|---|---|---|
| 🐕 Dog | 🐕 | Amber |
| 🐈 Cat | 🐈 | Purple |

- เลือกตอนสมัคร, **เปลี่ยนไม่ได้**

### Equipment Slots

| Slot | Field ใน DB | ตำแหน่ง | Category ที่รองรับ |
|---|---|---|---|
| Hat | `equippedHatId` | ด้านบน Character | HAT |
| Shirt | `equippedShirtId` | ด้านล่าง Character | SHIRT |
| Outfit | `equippedOutfitId` | ตรงกลาง Character | OUTFIT |

### Equip Flow

```
POST /api/characters/equip
{
  "itemId": "cuid...",
  "slot": "HAT" | "SHIRT" | "OUTFIT",
  "action": "equip" | "unequip"
}
```

**Validation สำหรับ Equip:**
- ผู้ใช้เป็นเจ้าของ Item (มี Purchase record)
- Category ของ Item ตรงกับ Slot
- Item เข้ากันได้กับ Character Type

---

## API Endpoints

| Method | Route | Auth | คำอธิบาย |
|---|---|---|---|
| `GET/POST` | `/api/auth/[...nextauth]` | — | NextAuth handler (login, session, CSRF) |
| `POST` | `/api/users` | ❌ | สมัคร Registered User ใหม่ (username, password, characterType) |
| `GET` | `/api/users/me` | ✅ | ดึงข้อมูล User ปัจจุบัน + Character + Equipment |
| `GET` | `/api/characters` | ✅ | ดึง Character ของ User ปัจจุบัน + Equipment items |
| `POST` | `/api/characters/equip` | ✅ | Equip/Unequip item ลง Character slot |
| `GET` | `/api/chat/token` | ✅ | สร้าง JWT สำหรับ Socket auth (หมดอายุ 5 นาที) |
| `GET` | `/api/inventory` | ✅ | ดึง Purchase ทั้งหมดของ User + รายละเอียด Item |
| `GET` | `/api/shop/items` | ✅ | ดึง Shop Items ทั้งหมด (filter ตาม Character, มี owned flag) |
| `POST` | `/api/shop/checkout` | ✅ | สร้าง Stripe Checkout Session สำหรับซื้อ Item |
| `POST` | `/api/stripe/webhook` | ❌ (Stripe Sig) | รับ Stripe webhook → สร้าง Purchase record |

---

## Database Schema

### ER Diagram (Overview)

```
┌──────────┐     1:1      ┌────────────┐
│   User   │ ────────────▶│ Character  │
│          │              │            │
│ id       │              │ type       │
│ username │              │ equippedHat│──┐
│ password?│              │ equippedShi│──┤  FK to ShopItem
│ isGuest  │              │ equippedOut│──┘
└────┬─────┘              └────────────┘
     │
     │ 1:N
     ▼
┌──────────┐    N:1    ┌────────────┐
│ Purchase │ ─────────▶│  ShopItem  │
│          │           │            │
│ userId   │           │ name       │
│ itemId   │           │ category   │
│ price    │           │ rarity     │
│ stripeId │           │ priceInCent│
└──────────┘           │ imageUrl   │
                       │ compatible │
     ┌──────────┐      └────────────┘
     │   User   │
     └────┬─────┘
          │ N:M (via ChatParticipant)
          ▼
┌─────────────────┐     1:N    ┌─────────────┐
│  ChatSession    │ ──────────▶│ ChatMessage  │
│                 │            │              │
│ status          │            │ content      │
│ startedAt       │            │ senderUserId │
│ endedAt         │            │ sentAt       │
└─────────────────┘            └──────────────┘
```

### Models (7 ตาราง)

| Model | คำอธิบาย |
|---|---|
| **User** | ผู้ใช้ (Guest + Registered), username unique max 24 ตัวอักษร |
| **Character** | Character ของ User (1:1), type DOG/CAT + 3 equipment slots |
| **ShopItem** | Item ในร้านค้า, category/rarity/price/compatibility |
| **Purchase** | บันทึกการซื้อ (userId+itemId unique), Stripe payment IDs |
| **ChatSession** | Session แชท, status: ACTIVE/ENDED_BY_USER/ENDED_BY_PARTNER/ENDED_BY_SYSTEM |
| **ChatParticipant** | เชื่อม User กับ ChatSession (M:N) |
| **ChatMessage** | ข้อความในแชท, content max 2,000 ตัวอักษร |

---

## Socket Events

### Client → Server

| Event | Payload | คำอธิบาย |
|---|---|---|
| `join_queue` | — | เข้าคิวหาคู่สนทนา (ต้องไม่อยู่ในแชท) |
| `leave_queue` | — | ออกจากคิว |
| `send_message` | `{ content: string }` | ส่งข้อความ (rate limited, max 2000 chars) |
| `typing_start` | — | แจ้งเริ่มพิมพ์ |
| `typing_stop` | — | แจ้งหยุดพิมพ์ |
| `skip_partner` | — | จบแชทปัจจุบัน + เข้าคิวใหม่อัตโนมัติ |
| `end_chat` | — | จบแชท, กลับสู่ Idle |

### Server → Client

| Event | Payload | คำอธิบาย |
|---|---|---|
| `queue_joined` | — | ยืนยันเข้าคิวสำเร็จ |
| `matched` | `{ partner, sessionId }` | จับคู่สำเร็จ (ข้อมูล Character คู่สนทนา) |
| `receive_message` | `{ content, senderId, sentAt }` | ข้อความเข้า (echo กลับไป sender ด้วย) |
| `partner_typing` | — | คู่สนทนากำลังพิมพ์ |
| `partner_stopped_typing` | — | คู่สนทนาหยุดพิมพ์ |
| `partner_disconnected` | — | คู่สนทนา disconnect/ออกไป |
| `error` | `{ code, message }` | Error codes: `ALREADY_IN_CHAT`, `NO_CHARACTER`, `RATE_LIMITED` |

---

## State Management (Zustand Stores)

| Store | State หลัก | Actions |
|---|---|---|
| **useChatStore** | `status`, `sessionId`, `partner`, `messages[]`, `isPartnerTyping` | `setStatus`, `setMatched`, `addMessage`, `setPartnerTyping`, `reset` |
| **useShopStore** | `items[]`, `loading`, `activeCategory` | `setItems`, `setActiveCategory`, `fetchItems` (→ GET /api/shop/items) |
| **useInventoryStore** | `purchases[]`, `loading` | `setPurchases`, `fetchInventory` (→ GET /api/inventory) |
| **useCharacterStore** | `character`, `loading` | `setCharacter`, `fetchCharacter` (→ GET /api/characters) |

---

## Seed Data

รันคำสั่ง `npm run db:seed` เพื่อสร้าง **14 Shop Items:**

### Hats (6 รายการ)

| ชื่อ | Rarity | ราคา | เข้ากันได้กับ |
|---|---|---|---|
| Party Hat | Common | $1.99 | Dog + Cat |
| Cowboy Hat | Uncommon | $3.49 | Dog + Cat |
| Crown | Rare | $5.99 | Dog + Cat |
| Wizard Hat | Legendary | $9.99 | Dog + Cat |
| Cat Ears Headband | Common | $1.49 | Dog เท่านั้น |
| Bone Headband | Common | $1.49 | Cat เท่านั้น |

### Shirts (4 รายการ)

| ชื่อ | Rarity | ราคา | เข้ากันได้กับ |
|---|---|---|---|
| Striped Tee | Common | $2.49 | Dog + Cat |
| Hawaiian Shirt | Uncommon | $3.99 | Dog + Cat |
| Tuxedo Vest | Rare | $6.49 | Dog + Cat |
| Gold Armor | Legendary | $12.99 | Dog + Cat |

### Outfits (4 รายการ)

| ชื่อ | Rarity | ราคา | เข้ากันได้กับ |
|---|---|---|---|
| Sailor Outfit | Uncommon | $4.99 | Dog + Cat |
| Ninja Suit | Rare | $7.99 | Dog + Cat |
| Space Suit | Rare | $8.99 | Dog + Cat |
| Dragon Costume | Legendary | $14.99 | Dog + Cat |

---

## Scripts & Commands

| คำสั่ง | คำอธิบาย |
|---|---|
| `npm run dev` | รัน Next.js development server (port 3000) |
| `npm run build` | Build production (generate Prisma + Next.js build) |
| `npm run start` | รัน production server |
| `npm run lint` | รัน ESLint |
| `npm run db:push` | Push Prisma schema ไป Database |
| `npm run db:migrate` | สร้าง + รัน Prisma migration |
| `npm run db:seed` | Seed Shop Items ลง Database |
| `npm run db:studio` | เปิด Prisma Studio (GUI จัดการ DB) |
| `npm run socket:dev` | รัน Socket.IO server ใน dev mode |

---

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         Client (Browser)                         │
│                                                                  │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌────────┐ ┌─────────┐│
│  │   Chat   │ │   Shop   │ │Customize │ │Inventory│ │ Profile ││
│  │   Page   │ │   Page   │ │   Page   │ │  Page  │ │  Page   ││
│  └────┬─────┘ └────┬─────┘ └────┬─────┘ └───┬────┘ └────┬────┘│
│       │             │            │            │           │      │
│  ┌────┴─────────────┴────────────┴────────────┴───────────┴───┐ │
│  │                    Zustand Stores                          │ │
│  │  useChatStore | useShopStore | useCharacterStore |         │ │
│  │  useInventoryStore                                         │ │
│  └──────────────────────┬────────────────────────────────────┘ │
│                          │                                      │
└──────────────────────────┼──────────────────────────────────────┘
                           │
              ┌────────────┼──────────────┐
              │ HTTP/REST  │              │ WebSocket
              ▼            │              ▼
┌──────────────────────┐   │   ┌────────────────────────┐
│   Next.js App        │   │   │  Socket.IO Server      │
│   (Port 3000)        │   │   │  (Port 3001)           │
│                      │   │   │                        │
│  ┌────────────────┐  │   │   │  ┌──────────────────┐  │
│  │  API Routes    │  │   │   │  │  authMiddleware   │  │
│  │  /api/auth     │  │   │   │  │  (JWT verify)    │  │
│  │  /api/users    │  │   │   │  ├──────────────────┤  │
│  │  /api/characters│ │   │   │  │  matchmaking     │  │
│  │  /api/shop     │  │   │   │  │  (in-memory      │  │
│  │  /api/inventory│  │   │   │  │   FIFO queue)    │  │
│  │  /api/chat     │  │   │   │  ├──────────────────┤  │
│  │  /api/stripe   │  │   │   │  │  chatHandler     │  │
│  └────────┬───────┘  │   │   │  │  (events +       │  │
│           │          │   │   │  │   rate limiting)  │  │
│  ┌────────┴───────┐  │   │   │  └────────┬─────────┘  │
│  │   NextAuth v5  │  │   │   │           │            │
│  │  (JWT Session) │  │   │   └───────────┼────────────┘
│  └────────────────┘  │   │               │
└──────────┬───────────┘   │               │
           │               │               │
           └───────────────┼───────────────┘
                           │
                           ▼
              ┌──────────────────────┐
              │     PostgreSQL       │
              │     (Prisma ORM)     │
              │                      │
              │  Users, Characters,  │
              │  ShopItems, Purchases│
              │  ChatSessions,       │
              │  ChatMessages        │
              └──────────┬───────────┘
                         │
              ┌──────────┴───────────┐
              │       Stripe         │
              │   (Payment Gateway)  │
              │                      │
              │  Checkout Sessions   │
              │  Webhooks            │
              └──────────────────────┘
```

---

## Key Design Decisions

| หัวข้อ | รายละเอียด |
|---|---|
| **Guest-first** | ไม่ต้องมี Email/Password — เลือก Username + Character แล้วเริ่มใช้ได้เลย |
| **Anonymous Chat** | คู่สนทนาเห็นเฉพาะ Character Type + Equipped Skin — ไม่เห็น Username |
| **Simple Matchmaking** | FIFO queue ไม่มี filter — ง่ายและรวดเร็ว |
| **In-memory State** | Queue + Active Chats อยู่ใน Memory — ไม่ persist, restart server = reset |
| **Separate Socket Server** | แยกจาก Next.js เพื่อ Scalability — เชื่อมด้วย JWT Secret + Shared DB |
| **Idempotent Webhook** | Stripe webhook ตรวจสอบ Purchase ซ้ำก่อนสร้าง — ป้องกัน Duplicate |
| **Zod Validation** | ทุก Input ผ่าน Zod schema validation — type-safe ตั้งแต่ Runtime |
