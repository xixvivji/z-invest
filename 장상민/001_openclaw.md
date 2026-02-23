### open claw설치 및 학습

다양한 작업을 동시에 효율적으로 진행하기 위해서 최근 핫한 AI 에이전트 openclaw를 설치해 보려고 한다. 나는 코드를 작성하고 AI 에이전트는 이전에 작성한 코드와 내용을 노션에 정리해 준다거나 다른 문서작업 및 코드 검수 및 여러작업을 동시에 진행 할 수 있음을 기대하고있다.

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
    - 프롬프트(명령어 입력 대기 상태)가 '사용자이름@DESKTOP-XXXXX:~$' 형태로 바뀌면 성공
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
4. http://localhost:설정한포트번호/#token=설정한 토큰으로 접속

매번 실행시키고 접속하기 불편하니 디스코드나 텔레그램과 같은 채팅 어플로 챗봇을 만들어서 사용할 예정임 로컬에서 테스트 해본 결과 잘 작동하는 것을 볼 수 있음

![image.png](attachment:1c218072-16d4-4d2a-ba88-6780aba7851a:image.png)

![image.png](attachment:5db581d4-64f2-48d7-b33a-ce8312c997b8:image.png)