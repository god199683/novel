# 서재 (Novel Archive)

소설 자료를 작품별 공간으로 나누어 쉽고 편하게 정리하고 이동할 수 있는 개인 소설 아카이브 웹 앱입니다.

## 주요 기능
- **아이디 + 비밀번호 로그인/회원가입**: 계정별 데이터 완전 격리 (Supabase Auth + RLS)
- **홈 서재 대시보드**: 소설 공간 생성·편집·삭제, 즐겨찾기, 진행 상태/장르 필터, 검색(`/` 단축키), 카드/목록 보기 전환
- **소설 공간 진입**: 작품별 공간 이동 및 상단 퀵 스위처로 다른 소설 공간으로 즉시 이동

## Supabase 초기 설정
1. Supabase Dashboard → **SQL Editor**에서 [`supabase/schema.sql`](supabase/schema.sql) 전체 스크립트를 실행합니다.
2. 아이디와 비밀번호만으로 즉시 회원가입/로그인할 수 있도록 Supabase Dashboard → **Authentication → Providers → Email**에서 **Confirm email** 옵션을 꺼 주세요 (`OFF`).

## 로컬 실행
```bash
npm install
npm run dev
```
