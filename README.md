# site-leader-dashboard

현장소장을 위한 리더십 업무 관리 웹앱입니다.

## 기능

- 대시보드: 오늘 일정, 팀 상태, 안전 점검률, 전체 진행률 요약
- 일정 관리: 일일 / 주간 / 월간 일정 등록 및 완료 처리
- 팀원 관리: 팀원 등록, 역할, 연락처 관리
- 안전 점검 체크리스트: 항목 추가 및 완료 체크
- 진행상황 리포트: 공정별 진행률 시각화
- 메모 / 노트: 중요 사항 기록

## 기술 스택

- HTML5
- CSS3
- Vanilla JavaScript
- LocalStorage

## 실행 방법

정적 웹앱이므로 아래 중 하나로 실행할 수 있습니다.

1. `/home/runner/work/site-leader-dashboard/site-leader-dashboard/index.html` 파일을 브라우저에서 직접 열기
2. 또는 저장소 루트에서 간단한 로컬 서버 실행

```bash
cd /home/runner/work/site-leader-dashboard/site-leader-dashboard
python3 -m http.server 8000
```

이후 브라우저에서 `http://localhost:8000`으로 접속하세요.
