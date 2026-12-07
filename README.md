# Master Data Demo

ระบบจัดการข้อมูลพื้นฐาน (Master Data Management) สำหรับจัดเก็บและดูแลข้อมูลยี่ห้อรถ รองรับการเพิ่ม อ่าน แก้ไข ลบ และค้นหาข้อมูล ผ่านเว็บ Angular และ REST API ที่พัฒนาด้วย Ruby on Rails

โปรเจกต์จัดเตรียม Docker Compose สำหรับเปิด Web, API และ PostgreSQL พร้อมกันด้วยคำสั่งเดียว โดย API จะดำเนินการ Database Migration และ Seed Data ให้อัตโนมัติเมื่อเริ่มทำงาน

## ความสามารถของระบบ

- แสดงรายการยี่ห้อรถ
- เพิ่มและแก้ไขข้อมูลยี่ห้อรถ
- เปิดหรือปิดสถานะการใช้งาน
- ค้นหาด้วยรหัสหรือชื่อ
- ยืนยันก่อนลบข้อมูล
- ตรวจสอบข้อมูลทั้ง Frontend, Backend และ Database
- แสดง Loading, Empty State และ API Error แยกจากกัน
- ป้องกันรหัสซ้ำโดยไม่สนใจตัวพิมพ์เล็ก-ใหญ่และช่องว่างหัวท้าย

## เทคโนโลยีที่ใช้

| ส่วน | เทคโนโลยี |
|---|---|
| Web (ระบบหน้าบ้าน) | Angular 22, TypeScript |
| API (ระบบหลังบ้าน) | Ruby 3.4.13, Ruby on Rails 8.1 |
| Database (ฐานข้อมูล) | PostgreSQL 17 |
| Automated Tests | Minitest, Vitest |
| Container | Docker, Docker Compose |

## สถาปัตยกรรมระบบ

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
PostgreSQL :5432
  │
  └── เปิดให้โปรแกรมภายนอกเชื่อมต่อผ่าน localhost:5433
```

ภายใน Docker network ตัว Web จะส่งคำขอ `/api` ไปยัง service ชื่อ `api` และ API จะเชื่อมต่อฐานข้อมูลผ่าน service ชื่อ `db`

## สิ่งที่ต้องติดตั้ง

- Git
- Docker Desktop
- Docker Compose ซึ่งรวมอยู่ใน Docker Desktop รุ่นปัจจุบัน

ไม่จำเป็นต้องติดตั้ง Ruby, Rails, Node.js หรือ PostgreSQL ลงในเครื่องโดยตรง

## วิธีติดตั้งและเริ่มระบบ

### 1. ดาวน์โหลดโปรเจกต์

```bash
git clone https://github.com/topno2547/master-data-demo.git
cd master-data-demo
```

หากดาวน์โหลดโปรเจกต์ไว้แล้ว ให้เปิด Terminal ที่โฟลเดอร์รากของโปรเจกต์

### 2. สร้างไฟล์ Environment

สร้างไฟล์ชื่อ `.env` ที่โฟลเดอร์ราก แล้วกำหนดรหัสผ่าน PostgreSQL:

```dotenv
DB_PASSWORD=change_this_password
```

ไฟล์ `.env` ถูกกำหนดไว้ใน `.gitignore` และไม่ควร commit ขึ้น Git

### 3. เปิดทุก Service

```bash
docker compose up -d --build
```

คำสั่งนี้จะ:

1. สร้างและเปิด PostgreSQL
2. รอจนฐานข้อมูลมีสถานะ Healthy
3. เปิด Rails API
4. รัน Migration และ Seed Data อัตโนมัติ
5. รอจน API มีสถานะ Healthy
6. เปิด Angular Web

การ Build ครั้งแรกอาจใช้เวลาหลายนาที เนื่องจากต้องดาวน์โหลด Image และ Dependencies

### 4. ตรวจสอบสถานะ

```bash
docker compose ps
```

Service `db` และ `api` ควรแสดงสถานะ `healthy` ส่วน `web` ควรแสดงสถานะ `Up`

## URL สำหรับใช้งาน

| รายการ | URL |
|---|---|
| หน้าเว็บ | [http://localhost:4201](http://localhost:4201) |
| Master Items API | [http://localhost:3001/api/master_items](http://localhost:3001/api/master_items) |
| Rails Health Check | [http://localhost:3001/up](http://localhost:3001/up) |

## REST API

| Method | Endpoint | การทำงาน |
|---|---|---|
| `GET` | `/api/master_items` | อ่านรายการทั้งหมด |
| `GET` | `/api/master_items/:id` | อ่านข้อมูลหนึ่งรายการ |
| `POST` | `/api/master_items` | เพิ่มข้อมูล |
| `PATCH` | `/api/master_items/:id` | แก้ไขข้อมูล |
| `DELETE` | `/api/master_items/:id` | ลบข้อมูล |

ตัวอย่าง Request สำหรับเพิ่มข้อมูล:

```json
{
  "master_item": {
    "code": "BR001",
    "name": "Toyota",
    "active": true
  }
}
```

## Database Migration และ Seed Data

API ใช้ [docker-entrypoint.dev](backend/bin/docker-entrypoint.dev) ดำเนินการก่อนเปิด Rails server:

```bash
bundle exec rails db:migrate
bundle exec rails db:seed
```

Seed Data จะตรวจสอบรหัสแบบ Normalize ด้วย `LOWER(TRIM(code))` ทุกครั้งที่ API เริ่มทำงาน:

- เพิ่มเฉพาะรายการมาตรฐานที่ยังไม่มี
- ไม่สร้างรหัสซ้ำ
- ไม่เขียนทับข้อมูลเดิม

ข้อมูล Seed เริ่มต้นประกอบด้วยยี่ห้อรถ 12 รายการ เช่น Toyota, Honda, Nissan, Mazda และ BMW

## การเชื่อมต่อ PostgreSQL ด้วย DBeaver

สร้าง PostgreSQL Connection ด้วยค่าต่อไปนี้:

| ค่า | รายละเอียด |
|---|---|
| Host | `localhost` |
| Port | `5433` |
| Database | `master_data_development` |
| Username | `master_data` |
| Password | ค่า `DB_PASSWORD` จากไฟล์ `.env` |

หมายเหตุ: Compose ชุดนี้ใช้ PostgreSQL ไม่ใช่ไฟล์ SQLite

## การทดสอบ

### Backend Tests

```bash
docker compose exec api env RAILS_ENV=test bundle exec rails db:prepare
docker compose exec api env RAILS_ENV=test bundle exec rails test
```

### Frontend Tests

```bash
docker compose exec web npm test -- --watch=false
```

### Frontend Production Build

```bash
docker compose exec web npm run build
```

### Code Quality และ Security

```bash
docker compose exec api bundle exec rubocop
docker compose exec api bundle exec brakeman --no-pager
```

ผลการตรวจล่าสุด:

- Backend: 28 tests ผ่าน
- Frontend: 26 tests ผ่าน
- รวม: 54 tests ผ่าน
- RuboCop: ไม่พบ Offense
- Brakeman: ไม่พบ Security Warning

## คำสั่ง Docker ที่ใช้บ่อย

### ดูสถานะ Service

```bash
docker compose ps
```

### ดู Log ทั้งระบบ

```bash
docker compose logs -f
```

ดูเฉพาะ API:

```bash
docker compose logs -f api
```

### Restart Service

```bash
docker compose restart api
docker compose restart web
```

### หยุดและลบ Container

```bash
docker compose down
```

ข้อมูล PostgreSQL จะยังอยู่ใน Docker volume

### ลบระบบพร้อมข้อมูลทั้งหมด

```bash
docker compose down -v
```

> คำเตือน: คำสั่งนี้ลบ PostgreSQL volume และข้อมูลทั้งหมดอย่างถาวร ใช้เฉพาะเมื่อต้องการเริ่มฐานข้อมูลใหม่จริง ๆ

## การเก็บรักษาข้อมูล

ข้อมูล PostgreSQL ถูกเก็บใน Named Volume ชื่อ `postgres_data` การสั่ง `docker compose down` ตามปกติจะไม่ลบข้อมูล

ตรวจสอบ Volume:

```bash
docker volume ls
```

## โครงสร้างโปรเจกต์

```text
master-data-demo/
├── backend/                    # Ruby on Rails API
│   ├── app/
│   ├── config/
│   ├── db/
│   │   ├── migrate/
│   │   └── seeds.rb
│   ├── test/
│   ├── Dockerfile.dev
│   └── bin/docker-entrypoint.dev
├── frontend/                   # Angular Web
│   ├── src/
│   ├── Dockerfile.dev
│   └── proxy.docker.json
├── compose.yaml                # Docker Compose configuration
├── .env                        # Environment variables; ไม่ commit
└── README.md
```

## การแก้ปัญหาเบื้องต้น

### ขึ้นข้อความ `DB_PASSWORD is required`

ตรวจสอบว่ามีไฟล์ `.env` ที่โฟลเดอร์รากและมีค่า:

```dotenv
DB_PASSWORD=your_password
```

### พอร์ตถูกใช้งานอยู่

Compose ใช้พอร์ตต่อไปนี้:

- Web: `4201`
- API: `3001`
- PostgreSQL: `5433`

หยุดโปรแกรมที่ใช้พอร์ตดังกล่าว หรือแก้ Host Port ใน `compose.yaml`

### API หรือ Web เปิดไม่ขึ้น

```bash
docker compose ps
docker compose logs --tail 100 api
docker compose logs --tail 100 web
```

### ต้องการ Build ใหม่โดยไม่ใช้ Cache

```bash
docker compose build --no-cache
docker compose up -d
```

## Environment

Docker Compose ชุดนี้ออกแบบสำหรับ Local Development และการสาธิตระบบ ไม่ใช่ Production Deployment
