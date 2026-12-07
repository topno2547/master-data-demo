
# Master Data Demo

ระบบจัดการข้อมูล Master Data รองรับการเพิ่ม อ่าน แก้ไข
ลบ และค้นหาข้อมูล ผ่าน REST API

## Technology Stack

- Frontend: Angular
- Backend: Ruby on Rails
- Database: PostgreSQL 17
- Container: Docker
- Orchestration: Docker Compose

## Prerequisites

- Git
- Docker Desktop
- Docker Compose

## Installation

1. Clone repository

   git clone https://github.com/topno2547/master-data-demo.git

2. Enter project directory

   cd master-data-demo

3. Create a .env file in the project root.

   DB_PASSWORD=your_password

4. Start all services

   docker compose up -d --build

Database migrations and initial seed data run automatically
when the API starts.

## Application URLs

- Web: http://localhost:4201
- API: http://localhost:3001/api/master_items

## Database Connection

- Host: localhost
- Port: 5433
- Database: master_data_development
- Username: master_data
- Password: DB_PASSWORD from .env

## Testing

Backend:

    docker compose exec api env RAILS_ENV=test bundle exec rails db:prepare
    docker compose exec api env RAILS_ENV=test bundle exec rails test

Frontend:

    docker compose exec web npm test -- --watch=false

Frontend build:

    docker compose exec web npm run build

## Test Results

- Backend: 28 tests passed
- Frontend: 26 tests passed
- Total: 54 tests passed
- Angular build: Passed

## Docker Commands

Check services:

    docker compose ps

View logs:

    docker compose logs -f

Stop services:

    docker compose down

Start services:

    docker compose up -d

## Data Persistence

PostgreSQL data is stored in the postgres_data Docker volume.

Do not use docker compose down -v unless you intend
to delete the database volume.

## Seed Behavior

Seed data is checked by normalized code on every API startup.
Only missing records are created; existing records are left unchanged.

## Environment

This Docker configuration is intended for local development.
