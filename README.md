# Master Data Demo

ระบบจัดการข้อมูลพื้นฐาน (Master Data) สำหรับยี่ห้อรถ รองรับการเพิ่ม อ่าน แก้ไข ลบ ค้นหา กรองตามสถานะ และแบ่งหน้า พัฒนาด้วย Angular, Ruby on Rails และ PostgreSQL

โปรเจกต์ใช้ Docker Compose เพื่อเปิด Web, API และ Database พร้อมกันด้วยคำสั่งเดียว โดย Rails API จะรัน Database Migration และ Seed Data อัตโนมัติก่อนเริ่มให้บริการ

## ความสามารถของระบบ

- แสดงรายการยี่ห้อรถครั้งละ 10 รายการ
- ค้นหาด้วยรหัสหรือชื่อยี่ห้อรถ
- กรองรายการตามสถานะใช้งานและไม่ใช้งาน
- เพิ่ม แก้ไข และลบข้อมูล พร้อมหน้าต่างยืนยันก่อนลบ
- ตรวจสอบข้อมูลที่จำเป็น ความยาว และรหัสซ้ำ
- แสดง Loading, Empty State, Validation Error และ API Error แยกกัน
- แจ้งผลการทำงานด้วย Toast Notification
- รองรับหน้าจอขนาดเล็กและการใช้งานด้วยคีย์บอร์ด

## เทคโนโลยีที่ใช้

| ส่วน | เทคโนโลยี |
| --- | --- |
| Frontend | Angular 22.3.2, Angular CLI 22.3.0, TypeScript 6.0.3, Signals, Vitest 5.1.2 |
| Backend | Ruby 3.4.13, Ruby on Rails 8.1.4.1, Minitest |
| Database | PostgreSQL 17 |
| Runtime / Package Manager | Node.js 24.23.0, npm 11.21.3 |
| Container | Docker, Docker Compose |

## ภาพรวมสถาปัตยกรรม

```text
Browser
  │
  ▼
Angular Web :4201
  │  /api/*
  ▼
Rails API :3001
  │
  ▼
PostgreSQL :5432 (ภายใน Docker)
  │
  └── localhost:5433 (สำหรับ DBeaver หรือโปรแกรมภายนอก)
```

Frontend ส่งคำขอ `/api` ผ่าน proxy ไปยัง Rails API ส่วน API เชื่อมต่อ PostgreSQL ด้วย service name `db` ภายใน Docker network

## โครงสร้าง Shared Components

Frontend แยกส่วนแสดงผลที่ใช้ซ้ำออกจาก `App Component` ดังนี้:

```text
App Component
├── API, State, Signals และ Business Logic
└── Shared Components
    ├── Input       # ช่องกรอกข้อมูลกลาง
    ├── Data Table  # ตารางข้อมูลกลาง
    └── Pagination  # ระบบแบ่งหน้ากลาง
```

- `App Component` เป็นผู้เรียก API และควบคุม State, Signals, การค้นหา, การกรอง, Pagination และ CRUD
- `Shared Input` รับค่าจาก Parent ผ่าน Signal Input และส่งข้อความที่ผู้ใช้กรอกกลับผ่าน `valueChange`
- `Shared Pagination` รับข้อมูลการแบ่งหน้า และส่งหมายเลขหน้าที่ผู้ใช้เลือกกลับผ่าน `pageChange`
- `Shared Data Table` ใช้ Generic Type รับ Columns และ Rows และรองรับ Custom Template สำหรับแสดงสถานะกับปุ่มแก้ไข/ลบ
- ปุ่มแก้ไขและลบใน Data Table อยู่ใน Custom Template ของ `App Component` และเรียก `editItem()` / `openDeleteModal()` โดยตรง ดังนั้น Data Table ไม่ได้ใช้ Output สำหรับสอง action นี้
- Shared Components ทั้งสามตัวไม่เรียก API โดยตรง

## ประวัติการพัฒนา

### Phase 1: Master Data CRUD

พัฒนาหน้าจอจัดการยี่ห้อรถและ REST API ให้รองรับการอ่าน เพิ่ม แก้ไข ลบ ค้นหา กรองสถานะ แบ่งหน้า ตรวจสอบข้อมูล และแจ้งผลการทำงาน ช่วยให้ข้อมูล Master Data ถูกจัดการผ่าน flow เดียวกันและลดความผิดพลาดจากการแก้ข้อมูลโดยตรง

### Phase 2: Docker & PostgreSQL

เปลี่ยนฐานข้อมูลเป็น PostgreSQL และจัดเตรียม Dockerfile กับ Docker Compose สำหรับ Web, API และ Database พร้อมกำหนด Health Check, Named Volume, Migration และ Seed Data อัตโนมัติ ช่วยให้ทีมเปิด environment เดียวกันได้ด้วยคำสั่งเดียวและเก็บข้อมูลข้ามการสร้าง container ใหม่

### Phase 3: Frontend Refactoring & Shared Components

แยก Input, Data Table และ Pagination ออกจาก `App Component` เป็น Shared Components พร้อมเพิ่ม Component Tests ช่วยลดโค้ด UI ที่ผูกกับหน้าเดียว ทำให้หน้าหลักรับผิดชอบ API/State/Business Logic ชัดเจนขึ้น และเตรียมโครงสร้างสำหรับการนำ Component กลับมาใช้ซ้ำ

## สิ่งที่ต้องติดตั้ง

- Git
- Docker Desktop ซึ่งมี Docker Compose รวมอยู่แล้ว

ไม่จำเป็นต้องติดตั้ง Ruby, Rails, Node.js หรือ PostgreSQL ลงในเครื่องโดยตรง

## เริ่มต้นใช้งาน

### 1. ดาวน์โหลดโปรเจกต์

```bash
git clone -b refactor/shared-components https://github.com/topno2547/master-data-demo.git
cd master-data-demo
```

หากมีโปรเจกต์อยู่แล้ว ให้เปิด Terminal ที่โฟลเดอร์รากของโปรเจกต์

### 2. สร้างไฟล์ Environment

สร้างไฟล์ `.env` ที่โฟลเดอร์ราก:

```dotenv
DB_PASSWORD=change_this_password
```

ห้าม commit ไฟล์ `.env` หรือรหัสผ่านจริงขึ้น Git

### 3. เปิดระบบทั้งหมด

```bash
docker compose up -d --build
```

คำสั่งนี้จะดำเนินการตามลำดับ:

1. เปิด PostgreSQL และรอจนฐานข้อมูลพร้อมใช้งาน
2. เปิด Rails API
3. รัน `rails db:migrate` และ `rails db:seed` อัตโนมัติ
4. รอจน API ผ่าน Health Check
5. เปิด Angular Web

### 4. ตรวจสอบสถานะ

```bash
docker compose ps
```

`db` และ `api` ควรมีสถานะ `healthy` ส่วน `web` ควรมีสถานะ `Up`

## URL สำหรับใช้งาน

| รายการ | URL |
| --- | --- |
| หน้าเว็บ | [http://localhost:4201](http://localhost:4201) |
| Master Items API | [http://localhost:3001/api/master_items](http://localhost:3001/api/master_items) |
| Rails Health Check | [http://localhost:3001/up](http://localhost:3001/up) |

## REST API

| Method | Endpoint | การทำงาน |
| --- | --- | --- |
| `GET` | `/api/master_items` | อ่านรายการทั้งหมด |
| `GET` | `/api/master_items/:id` | อ่านข้อมูลหนึ่งรายการ |
| `POST` | `/api/master_items` | เพิ่มข้อมูล |
| `PATCH` | `/api/master_items/:id` | แก้ไขข้อมูล |
| `DELETE` | `/api/master_items/:id` | ลบข้อมูล |

Endpoint ทั้งหมดในตารางได้รับการยืนยันจาก `rails routes` แล้ว โดยเชื่อมกับ action `index`, `show`, `create`, `update` และ `destroy` ตามลำดับ นอกจากนี้ Rails ยังสร้าง `PUT /api/master_items/:id` สำหรับ action `update` ด้วย แต่ Frontend ปัจจุบันใช้ `PATCH`

ตัวอย่างข้อมูลสำหรับเพิ่มหรือแก้ไข:

```json
{
  "master_item": {
    "code": "BR013",
    "name": "Example Brand",
    "active": true
  }
}
```

## Migration และ Seed Data

ไฟล์ `backend/bin/docker-entrypoint.dev` จะรันคำสั่งต่อไปนี้ทุกครั้งที่ API container เริ่มทำงาน:

```bash
bundle exec rails db:migrate
bundle exec rails db:seed
```

Seed กำหนดข้อมูลยี่ห้อรถเริ่มต้น 12 รายการ ก่อนสร้างแต่ละรายการจะตรวจว่ามี `code` เดิมหรือไม่ด้วยเงื่อนไข `LOWER(TRIM(code))` เทียบกับรหัส Seed ที่แปลงเป็นตัวพิมพ์เล็ก หากพบจะข้ามรายการนั้น และหากไม่พบจึงเรียก `create!`

กลไกนี้ป้องกันการสร้าง Seed ซ้ำจากความต่างของตัวพิมพ์เล็ก-ใหญ่หรือช่องว่างหัวท้าย แต่ไม่ได้แก้ไขชื่อหรือสถานะของข้อมูลเดิม และจำนวนข้อมูลจริงอาจมากกว่า 12 รายการเมื่อผู้ใช้เพิ่มข้อมูลผ่านระบบ

- หากผู้ใช้ลบรายการ Seed เดิม เมื่อเริ่ม API container ใหม่ `db:seed` จะพบว่าไม่มี `code` นั้นและสร้างรายการกลับมาด้วยค่าที่กำหนดใน `seeds.rb`
- หากผู้ใช้เปลี่ยนเฉพาะ `name` หรือ `active` แต่ยังใช้ `code` เดิม Seed จะข้ามรายการนั้นและเก็บค่าที่ผู้ใช้แก้ไว้
- หากผู้ใช้เปลี่ยน `code` ของรายการ Seed เดิม เมื่อเริ่ม API container ใหม่ ระบบจะมองว่า `code` ต้นฉบับหายไปและสร้างรายการใหม่ด้วยรหัสต้นฉบับ ส่วนรายการที่เปลี่ยนรหัสจะยังคงอยู่ จึงอาจมีทั้งสองรายการ

## เชื่อมต่อ PostgreSQL ด้วย DBeaver

สร้าง PostgreSQL Connection ด้วยค่าต่อไปนี้:

| ค่า | รายละเอียด |
| --- | --- |
| Host | `localhost` |
| Port | `5433` |
| Database | `master_data_development` |
| Username | `master_data` |
| Password | ค่า `DB_PASSWORD` ในไฟล์ `.env` |

> โปรเจกต์ปัจจุบันใช้ PostgreSQL ไม่ได้ใช้ไฟล์ SQLite

## การทดสอบ

เปิด services ด้วย `docker compose up -d` ก่อนรันคำสั่งทดสอบ

ผลการทดสอบล่าสุดเมื่อวันที่ **8 ธันวาคม 2026**:

| Test Suite | Passed |
| --- | ---: |
| App Component | 24/24 |
| Master Item Service | 6/6 |
| Shared Input | 8/8 |
| Shared Pagination | 8/8 |
| Shared Data Table | 6/6 |
| Frontend Total | 52/52 |
| Backend Total | 28/28 |
| **Total** | **80/80** |

Backend มี 43 assertions, 0 failures, 0 errors และ 0 skips ส่วน Frontend Production Build สำเร็จ และ Docker Compose เริ่มทำงานครบทั้ง 3 services ได้แก่ `db`, `api` และ `web`

### Frontend Tests

```bash
docker compose exec web npm test -- --watch=false
```

### Frontend Production Build

```bash
docker compose exec web npm run build
```

### Backend Tests

```bash
docker compose exec api env RAILS_ENV=test bundle exec rails db:prepare
docker compose exec api env RAILS_ENV=test bundle exec rails test
```

### Code Quality และ Security

```bash
docker compose exec api bundle exec rubocop
docker compose exec api bundle exec brakeman --no-pager
```

ผลการรันจริงวันที่ 8 ธันวาคม 2026: RuboCop ตรวจ 29 files และรายงาน `no offenses detected` ส่วน Brakeman 8.1.1 รัน 80 checks และรายงาน 0 errors กับ 0 security warnings

## ความปลอดภัยของไฟล์ตั้งค่า

- ห้าม commit `.env` หรือเปิดเผยค่า `DB_PASSWORD` จริงใน README, Issue, Log หรือ Screenshot
- ห้ามนำไฟล์ Secret, private key, token หรือ `backend/.kamal/secrets` ขึ้น GitHub
- ก่อน commit ให้ตรวจ `git status` และ `git diff --cached` ทุกครั้ง และควร stage เฉพาะไฟล์ที่ต้องการแทนการใช้ `git add .` เมื่อมีไฟล์ที่ยังไม่ได้ตรวจสอบ

## คำสั่ง Docker ที่ใช้บ่อย

ดูสถานะ services:

```bash
docker compose ps
```

ดู log ทั้งระบบ:

```bash
docker compose logs -f
```

ดู log เฉพาะ service:

```bash
docker compose logs --tail 100 api
docker compose logs --tail 100 web
docker compose logs --tail 100 db
```

Rebuild เฉพาะ Frontend:

```bash
docker compose up -d --build --no-deps web
```

หยุดและลบ containers โดยเก็บข้อมูล PostgreSQL ไว้:

```bash
docker compose down
```

ลบ containers พร้อมข้อมูล PostgreSQL ทั้งหมด:

```bash
docker compose down -v
```

> คำเตือน: `docker compose down -v` จะลบ PostgreSQL volume และข้อมูลทั้งหมดอย่างถาวร

## โครงสร้างโปรเจกต์

```text
master-data-demo/
├── backend/
│   ├── app/
│   │   ├── controllers/api/
│   │   └── models/
│   ├── config/
│   ├── db/
│   │   ├── migrate/
│   │   └── seeds.rb
│   ├── test/
│   ├── bin/docker-entrypoint.dev
│   └── Dockerfile.dev
├── frontend/
│   ├── src/app/
│   │   ├── services/
│   │   └── shared/components/
│   │       ├── input/
│   │       ├── data-table/
│   │       └── pagination/
│   ├── proxy.docker.json
│   └── Dockerfile.dev
├── compose.yaml
├── .env                    # ไม่ commit
└── README.md
```

## การแก้ปัญหาเบื้องต้น

### ขึ้นข้อความ `DB_PASSWORD is required`

ตรวจสอบว่าไฟล์ `.env` อยู่ที่โฟลเดอร์รากและมีค่า `DB_PASSWORD`

### เปิดเว็บไซต์ไม่ได้

```bash
docker compose ps
docker compose logs --tail 100 api
docker compose logs --tail 100 web
```

หาก Docker CLI ใช้งานไม่ได้ ให้ตรวจว่า Docker Desktop เปิดอยู่และเปิด WSL Integration สำหรับ Linux distribution ที่ใช้งาน

### API แจ้งว่า server ทำงานอยู่แล้ว

หาก container เก่าหยุดผิดปกติและพบ stale `server.pid` ให้สร้างเฉพาะ API และ Web containers ใหม่ โดยไม่ลบ database volume:

```bash
docker compose rm -f api web
docker compose up -d
```

### พอร์ตถูกใช้งานอยู่

พอร์ตที่ระบบใช้:

- Web: `4201`
- API: `3001`
- PostgreSQL สำหรับโปรแกรมภายนอก: `5433`

### ต้องการ Build ใหม่โดยไม่ใช้ Cache

```bash
docker compose build --no-cache
docker compose up -d
```

## หมายเหตุ

Docker Compose ชุดนี้ออกแบบสำหรับ Local Development และการสาธิตระบบ ไม่ใช่ Production Deployment
