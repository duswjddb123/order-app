# COZY - 커피 주문 앱 PRD

## 1. 제품 개요

COZY는 고객이 커피 메뉴를 담아 주문하고, 관리자가 재고와 제조 상태를 처리하는 풀스택 웹 애플리케이션이다.

- 브라우저 타이틀: `COZY - 커피 주문 앱`
- 프런트엔드: `ui/` (React + Vite + JavaScript + CSS)
- 백엔드: `server/` (Node.js + Express + pg + dotenv + cors)
- 데이터베이스: PostgreSQL `coffee_order_db`

## 2. 폴더 구조

```text
/
├── .gitignore
├── docs/
│   ├── .gitignore
│   └── PRD.md
├── ui/
│   ├── .gitignore
│   ├── .env
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── public/
│   │   ├── americano-ice.jpg
│   │   ├── americano-hot.jpg
│   │   └── caffe-latte.jpg
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── api.js
│       ├── format.js
│       ├── index.css
│       └── components/
└── server/
    ├── .gitignore
    ├── .env
    ├── .env.example
    ├── package.json
    ├── index.js
    ├── db.js
    ├── create-schema.js
    └── routes/
        ├── menus.js
        └── orders.js
```

`.gitignore`는 루트, `docs/`, `ui/`, `server/`에 두며 `.env`, `node_modules`, `dist`를 커밋 대상에서 제외한다. `.env.example`은 공유용 예시로 남긴다.

## 3. 디자인 가이드

- 메인 테마 색: `#2563eb`
- 본문 배경은 밝은 회색, 콘텐츠 카드는 흰색, 둥근 모서리, 은은한 그림자
- 전체 콘텐츠 폭은 최대 1040px이며 브라우저 가로 중앙에 정렬
- 헤더
  - 배경 `#2563eb`, 전체 너비
  - 왼쪽 브랜드명 `COZY` (흰색, 굵게)
  - 오른쪽 탭 `주문하기`, `관리자`
  - 탭은 흰색 테두리. 활성 탭은 흰 배경 + 파란 글씨. 호버 시 배경이 달라진다.

## 4. 주문하기 화면

헤더 아래 메뉴 영역과 장바구니 영역을 세로로 배치한다.

### 4.1 메뉴 목록

3열 카드 그리드. 좁은 화면에서는 1열로 줄어든다. 데이터는 `GET /api/menus`로 가져온다.

초기 샘플:

| 이름 | 설명 | 가격 | 이미지 | 재고 |
| --- | --- | --- | --- | --- |
| 아메리카노(ICE) | 시원한 아이스 아메리카노 | 4,000원 | `/americano-ice.jpg` | 10 |
| 아메리카노(HOT) | 따뜻한 핫 아메리카노 | 4,000원 | `/americano-hot.jpg` | 10 |
| 카페라떼 | 부드러운 카페라떼 | 5,000원 | `/caffe-latte.jpg` | 10 |

각 메뉴 옵션:

- 샷 추가 (+500원)
- 시럽 추가 (+0원)

카드 위→아래 구성:

1. `image_url` 이미지. 파일이 없거나 로드에 실패하면 깨진 아이콘 대신 COZY 플레이스홀더를 보여 준다.
2. 이름(굵게)과 가격(파란색, 천 단위 콤마, `원`)
3. 설명
4. 옵션 체크박스. 글씨는 12px, 세로 간격은 좁게 유지한다.
5. 카드 너비의 파란색 `담기` 버튼. 재고가 0이면 문구를 `품절`로 바꾸고 비활성화한다.

같은 메뉴를 담을 때 장바구니에 이미 있는 수량이 재고를 넘으면 추가하지 않는다.

### 4.2 장바구니

메뉴 아래 흰색 카드. 제목은 `장바구니`. 본문은 좌우 2분할이며, 모바일에서는 세로로 쌓인다.

왼쪽 주문 내역:

- 메뉴와 옵션 조합이 같으면 줄을 추가하지 않고 수량만 증가
- 표시: `메뉴명 (선택한 옵션)` + 우측 정렬 항목 총액 + `-` 수량 `+`
- 수량 라벨 문구는 넣지 않는다. 이름/가격과 수량 버튼 사이에 여백을 둔다.
- 수량이 0이 되면 해당 줄을 제거한다.

오른쪽 결제 요약:

- `총 금액`과 합계를 우측 정렬. 합계는 파란색으로 강조
- 하단 파란색 `주문하기` 버튼
- 장바구니가 비어 있으면 버튼을 비활성화
- 클릭 시 `POST /api/orders`로 전송
- 성공하면 `주문이 성공적으로 완료되었습니다!` alert 후 장바구니를 비우고 메뉴 재고를 다시 불러온다
- 실패하면 서버 오류 메시지를 alert로 보여 준다

## 5. 관리자 화면

헤더 아래 세 개의 카드 섹션을 세로로 배치한다. 화면 진입 후 5초마다 메뉴와 주문을 다시 조회해 건수를 계산한다.

### 5.1 관리자 대시보드

가로 4칸: `총 주문`, `주문 접수`, `제조 중`, `제조 완료`. 값은 주문 목록에서 상태별로 계산하고 큰 파란색 숫자로 표시한다.

### 5.2 재고 현황

메뉴 3개를 3열 카드로 표시한다. 각 카드 상단은 메뉴명, `N개`, 상태 배지를 한 줄에 둔다.

| 재고 | 배지 | 색 |
| --- | --- | --- |
| 0개 | 품절 | 빨간색 |
| 1~4개 | 주의 | 주황색 |
| 5개 이상 | 정상 | 초록색 |

하단 `-`, `+`는 재고를 1씩 바꿔 `PATCH /api/menus/:id/stock`으로 즉시 저장한다. 재고 0에서는 `-`를 비활성화한다.

### 5.3 주문 현황

`GET /api/orders` 결과를 최신순으로 표시한다.

- 왼쪽: `2026. 12. 2. 오전 11:30:00` 형식의 주문 일시, 메뉴 내역 `아메리카노(ICE) (샷 추가) x 1`
- 오른쪽: 총 금액(파란색)과 상태 버튼
- 새 주문 상태는 `주문 접수`이고 버튼 문구는 `제조 시작`
- `제조 시작` 클릭 → 상태 `제조 중`, 버튼 문구 `제조 완료`
- `제조 완료` 클릭 → 상태 `제조 완료`, 버튼 대신 완료 배지

상태 전이는 `주문 접수` → `제조 중` → `제조 완료`만 허용한다.

## 6. 환경 변수

### server/.env

```env
PORT=3001
DB_HOST=localhost
DB_PORT=5432
DB_NAME=coffee_order_db
DB_USER=postgres
DB_PASSWORD=postgres
NODE_ENV=development
```

배포 환경에서 `DATABASE_URL`이 있으면 개별 `DB_*`보다 우선한다. `NODE_ENV=production`이면 PostgreSQL 연결에 `ssl: { rejectUnauthorized: false }`를 사용한다.

### ui/.env

```env
VITE_API_BASE_URL=http://localhost:3001/api
```

값이 없으면 프런트엔드는 `http://localhost:3001/api`를 사용한다.

## 7. 데이터베이스

서버 시작(`node index.js`)과 `node create-schema.js` 실행 시 동작:

1. `coffee_order_db` 데이터베이스가 없으면 생성한다. (`DATABASE_URL` 사용 시 이 단계는 생략)
2. 테이블이 없으면 생성한다.
3. `menus`가 비어 있으면 샘플 메뉴 3종과 메뉴별 옵션 2종을 넣는다. 이미 메뉴가 있으면 다시 넣지 않는다.

### menus

| 컬럼 | 설명 |
| --- | --- |
| id | PK |
| name | 메뉴명 |
| description | 설명 |
| price | 기본 가격 |
| image_url | 이미지 경로 |
| stock_quantity | 재고, 0 이상 |
| created_at, updated_at | 생성/수정 시각 |

### options

| 컬럼 | 설명 |
| --- | --- |
| id | PK |
| menu_id | menus FK |
| name | 옵션명 |
| price | 추가 금액 |

### orders

| 컬럼 | 설명 |
| --- | --- |
| id | PK |
| total_price | 주문 합계 |
| status | 기본값 `주문 접수`. 허용 값: `주문 접수`, `제조 중`, `제조 완료` |
| created_at | 주문 시각 |

### order_items

| 컬럼 | 설명 |
| --- | --- |
| id | PK |
| order_id | orders FK |
| menu_id | menus FK |
| menu_name | 주문 시점 메뉴명 |
| options | 선택 옵션 JSON (`id`, `name`, `price`) |
| quantity | 수량 |
| item_price | 옵션 포함 라인 합계 |

금액은 서버가 메뉴/옵션 가격으로 다시 계산한다.

## 8. REST API

공통 베이스: `/api`  
실패 응답: `{ "error": "메시지" }`

### GET /api/menus

메뉴, 옵션, 현재 재고를 id 오름차순으로 반환한다.

### PATCH /api/menus/:id/stock

```json
{ "delta": 1 }
```

`delta`는 0이 아닌 정수. 결과가 0 미만이면 400. 메뉴가 없으면 404.

### GET /api/orders

주문과 상세 항목을 `created_at DESC, id DESC`로 반환한다.

### POST /api/orders

한 트랜잭션에서 `orders`, `order_items` 저장과 `menus.stock_quantity` 차감을 함께 처리한다. 재고가 부족하거나 메뉴/옵션이 잘못되면 전체를 롤백하고 400을 반환한다. 성공 시 201, 초기 상태는 `주문 접수`.

```json
{
  "items": [
    { "menu_id": 1, "quantity": 1, "option_ids": [1] }
  ]
}
```

### PATCH /api/orders/:id/status

```json
{ "status": "제조 중" }
```

허용 전이만 반영한다. 주문이 없으면 404, 전이가 아니면 400.

### GET /api/health

배포 확인용. `{ "ok": true }`

## 9. 실행 방법

PostgreSQL이 로컬 `localhost:5432`에서 동작하고, 사용자 `postgres` / 비밀번호 `postgres`로 접속 가능해야 한다.

```bash
cd server
npm install
npm run dev
```

```bash
cd ui
npm install
npm run dev
```

- API: `http://localhost:3001`
- 화면: Vite가 안내하는 로컬 주소 (기본 `http://localhost:5173`)

프로덕션 빌드:

```bash
cd ui
npm run build
```

```bash
cd server
npm start
```

Render에 올릴 때는 서버 `NODE_ENV=production`과 `DATABASE_URL`(또는 동일한 `DB_*`)을 설정하고, 정적 프런트엔드에는 배포된 API 주소를 `VITE_API_BASE_URL`로 넣는다. 서버는 `0.0.0.0`에 바인딩한다.
