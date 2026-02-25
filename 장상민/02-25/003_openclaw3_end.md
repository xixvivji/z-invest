### open claw설치 및 학습

다양한 작업을 동시에 효율적으로 진행하기 위해서 AI 에이전트를 설치해 보려고 한다. 나는 코드를 작성하고 AI 에이전트는 이전에 작성한 코드와 내용을 노션에 정리해 준다거나 다른 문서작업 및 코드 작업을 동시에 진행 할할 수 있음을 기대하고있다.

window에서 open claw를 사용하기 위해선  WSL2를 설치해야한다

**WSL2 설치하기 (리눅스 환경 준비) WSL이 뭘까?**

- **WSL(Windows Subsystem for Linux)**은 윈도우 안에서 리눅스를 돌릴 수 있게 해주는 마이크로소프트의 공식 기능이다 OpenClaw는 원래 맥/리눅스용으로 만들어졌기 때문에 윈도우에서는 WSL2를 통해 설치해야 한다.
1. powershell 관리자 권한으로 실행
2. wsl --install 실행
3. ubuntu 초기 설정
    
    
    | **입력 항목** | **설명** |
    | --- | --- |
    | username | 영문 소문자로 원하는 이름 입력 (예: myname) |
    | password | 비밀번호 설정 (입력 시 화면에 안 보이는 게 정상임!) |
4. 설치 확인
    - 프롬프트(명령어 입력 대기 상태)가 '사용자이름@DESKTOP-XXXXX:~$' 형태로 바뀌면 성공!
5. sudo apt update && sudo apt upgrade -y 로 시스템 업데이트
6. node 22버전 이상 설치!!
    - curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash - sudo apt install -y nodejs
7. node --version 노드 설치 확인 후  22.xx.. 나오면 설치 완료 → node설치시 npm은 자동설치됨
8. npm으로 설치하려고 할때 의존성 패키지가 없어서 설치 에러날때 
    - sudo apt update
    sudo apt install -y build-essential
9. 그리고 npm install -g openclaw@latest 설치
10. 혹은 5번 이후에 공식 스크립트로 설치해 버리기
    - curl -fsSL https://openclaw.ai/install.sh | bash
11. openclaw --version 입력시 2026.x.x 버전으로 나오면 성공

open claw codex연동법

1. powershell 키고 wsl로 ubuntu들어가기( wsl -d Ubuntu ) → openclaw 실행 → 에러 발생시 
2. openclaw config set gateway.mode local 게이트웨이를 로컬로 잡기
3. openclaw config get gateway.mode 설정확인 local로 뜨면 됨
4. openclaw daemon restart 재시작 후 http://localhost:18789/접속해보기
5. 다시 터미널에서 openclaw onboard --auth-choice openai-codex codex를 연결하기 위한 온보드 재실행 
6. 가끔 토큰이 만료되어서 로그인이 풀리면 openclaw configure치고 다시 model선택해서 인증하면됨

open claw local실행법 → 나중에 챗봇으로 연동예정

1. powershell을 열고 체크 후 입력
2. wsl --list 리스트 확인후
    
    ```bash
    Linux용 Windows 하위 시스템 배포:
    docker-desktop(기본값)
    Ubuntu
    ```
    
3. wsl -d ubuntu 입력해서 진입
ssafy@DESKTOP-6MRTL1B:/mnt/c/WINDOWS/System32$ cd ~ 로 홈에 설치한곳으로 빠져 나와서 ssafy@DESKTOP-6MRTL1B:~$ openclaw 입력후 실행
4. [http://localhost:설정한포트번호/#token=설정한 토큰](http://localhost:18789/#token=c596fac24517676e56bf13c5ba1174829f557b7fcd3a47d0) 로 접속

매번 실행시키고 접속하기 불편하니 디스코드나 텔레그램과 같은 채팅 어플로 챗봇을 만들어서 사용할 예정임 로컬에서 테스트 해본 결과 잘 작동하는 것을 볼 수 있음

![image.png](image/image%20(1).png)

![image.png](image/image%20(2).png)

설치후에 wsl -d ubuntu 로 들어가서

openclaw onboard --install-daemon 입력후 yes클릭시 부팅시에 openclaw 자동실행됨

---

### openclaw + discord연동

**1. 데몬 등록 (부팅 시 자동 실행)**

bash

`openclaw onboard --install-daemon`

Yes 선택해서 완료

**3. Discord 봇 생성**

- https://discord.com/developers/applications 에서 New Application
- Bot 탭 → 토큰 복사, Message Content Intent 켜기
    
    ![image.png](image/image%20(3).png)
    
- OAuth2 → URL Generator → `bot` + `View Channels`, `Send Messages`, `Read Message History` 권한 체크
    
    ![image.png](image/image%20(4).png)
    
- Generated URL로 본인 Discord 서버에 봇 초대 완료
    
    ![image.png](image/image%20(5).png)
    

**4. Discord 플러그인 설치** 

bash

`openclaw plugins install @openclaw/discord`

**5. openclaw configure → Channels → Discord 설정**

- 봇 토큰 입력
- Allowlist 선택
- 채널 ID 등록
    - 채널 ID 서버 ID 확인법
        
        Discord 개발자 모드 설정
        
        - Discord → 설정(톱니바퀴) → 고급 → 개발자 모드 ON
        - 채널이나 서버에 우클릭시 ID 복사 메뉴 생김
- DM 정책 No (기본값 pairing 유지)
- 설정 저장 완료

**6. 게이트웨이 재시작**

bash

`openclaw gateway stop && openclaw gateway --port 18789`

`[discord] logged in` 확인된다면 연결 성공함

**8. 멘션 없이 대화하도록 설정** 

맨션의 불편함 해결

![image.png](image/image%20(6).png)

![image.png](image/image%20(7).png)

- `~/.openclaw/openclaw.json` 에서 guilds 설정에 `requireMention: false` 추가

```json
"guilds": {
  "서버ID": {
    "requireMention": false,
    "channels": {
      "채널ID": {
        "allow": true
      }
    }
  }
}
```

**9. 데몬 시작 및 상태 확인**

bash

`systemctl --user start openclaw-gateway.service`데몬 설정
`openclaw gateway status`

`running (pid xxxx, state active)` 확인 → 쉘 꺼도 백그라운드로 동작 

**10. USER.md에 작업 환경 설정**

- 파일: `~/.openclaw/workspace/USER.md`
- 명령어: `nano ~/.openclaw/workspace/USER.md`
- 추가 내용:

```json
## 작업 환경
- Windows 11, WSL2 Ubuntu 환경에서 실행 중
- Windows 사용자명: SSAFY
- 기본 작업 경로: /mnt/c/Users/SSAFY/Desktop
- 파일 작업 시 경로 미지정이면 /mnt/c/Users/SSAFY/Desktop 기준으로 작업
- 따로 요청이 없다면 /home/ssafy 경로는 절대 사용하지 말 것
```

**11. SOUL.md에 컨펌 규칙 추가**

- 파일: `~/.openclaw/workspace/SOUL.md`
- 명령어: `nano ~/.openclaw/workspace/SOUL.md`
- 추가 내용:

```json
## 핵심 규칙
- 파일 생성, 수정, 삭제 등 모든 작업 전에 반드시 사용자 확인을 받아라
- "~해줘" 요청이 와도 바로 실행하지 말고 "~를 할게요. 진행할까요?" 라고 먼저 물어봐라
```

**12. openclaw.json에 exec 컨펌 설정**

- 파일: `~/.openclaw/openclaw.json`
- 추가 내용:

```json
"tools": {
  "exec": {
    "security": "allowlist",
    "ask": "on-miss"
  }
}
```

컨펌 동작 구조:

- **`tools.exec` 설정** → 셸 명령 실행 시 시스템 레벨 강제 컨펌
- **SOUL.md 규칙** → 파일 생성/수정/삭제(`write` 툴) 시 AI 프롬프트 기반 컨펌

---

### 기본 사용성 설정

- OAuth 재로그인 방법 확인

`openclaw configure`

Model 섹션 선택 → Codex OAuth 재로그인 (토큰 만료 시마다 필요)

- openclaw 상태 확인 명령어

`openclaw status`

- 재부팅 시 자동 실행 설정

`openclaw onboard --install-daemon`

Yes 선택 → systemd에 등록 완료

확인:

`openclaw status`

Gateway service: systemd installed · enabled · running 뜨면 재부팅시 자동실행 됨

- 세션 토큰 모두 소진시 → 느려질 수 있고 과거 대화부터 짤리기 시작함

`openclaw sessions reset`

위 명령어로 세션 토큰량 리셋 가능

→ 장점 : 모델 응답 품질이 오히려 좋아질 수 있음 →  완전 깨끗한 상태에서 다시 시작하기때문에 응답 정확도가 높아짐

→ 단점 : 지금까지 쌓인 **모든 메시지 히스토리 삭제 → 새 채팅 여는것과 동일함**

⇒ 하나의 작업 이후에 토큰이 5-60% 찼을때 새로 비우고 시작하면 좋음

---

### 기대하던 노션 자동정리

- 웹 브라우저 익스텐션 설치

1단계: WSL에서 확장 프로그램 설치

`openclaw browser extension install`

**2단계: 경로 확인**

```bash
`openclaw browser extension path
```
예시: `/home/ssafy/.openclaw/browser-extension` 이런 경로가 나올꺼임

**3단계: Windows 탐색기에서 접근**
탐색기 주소창에 입력:
```
\\wsl$\Ubuntu\home\ssafy\.openclaw\browser-extension`
```

(2단계 경로에서 `/home/ssafy/` 앞에 `\\wsl$\Ubuntu` 붙이면 됨)

\\wsl$\Ubuntu\home\ssafy\.openclaw\browser\chrome-extension

![image.png](image/image%20(8).png)

**4단계: Chrome에 로드**

1. `chrome://extensions` 접속
2. 우측 상단 **개발자 모드** 키고
3. **압축 해제된 확장 프로그램 로드** 클릭해서 chrome-extension폴더경로 선택 그럼 아래와 같은 화면이 나온다

![image.png](image/image%20(9).png)

4. wsl에서 cat ~/.openclaw/openclaw.json | grep -A 2 "auth” 입력후 토큰 복붙

**토큰 인증 안됐던 원인 정리**

1. **근본 원인: 버전 문제**
    - 구버전(2026.2.22)에서 relay 토큰 인증 버그가 있었음
    - `openclaw update`로 2026.2.23으로 올리니 해결됨
2. **WSL ↔ Windows 네트워크 구조 문제**
    - Gateway(WSL)와 Chrome(Windows)이 서로 다른 머신 취급
    - 이 둘을 연결하는 **node host**가 필요했음
    - `openclaw node install` + `systemctl --user start openclaw-node.service`로 해결

**결론적으로 두 가지가 모두 필요했다**

- `openclaw update` → 토큰 인증 버그 수정
- `openclaw node install` → WSL ↔ Windows 브릿지 역할

![image.png](image/image%20(10).png)
- 토큰 인증 성공

![image.png](image/image%20(11).png)

→ 오류가 사라졌다!

- 크롬 확장 프로그램 에서 클릭후 on이 된 상태면 그 브라우저에 대한 디버깅이 걸린다

![image.png](image/image%20(12).png)

![image.png](image/image%20(13).png)

- 봇이 있는 채널에 테스트를 진행해 보았다

![image.png](image/image%20(14).png)

- 노션페이지를 읽고 프롬프트를 아주 잘 작성새주는 모습을 볼 수 있다.

가장 핫한 AI Agent인 openClaw를 노션과 연동해 보았다. 노션 자동화를 통해 앞으로 개발을 진행하는데 있어서 무한한 문서작업의 굴레를 벗어나게 해줄 수 있는 효율적인 도구가 되었으면 한다. 이번 프로젝트도 화이팅 해보자!!