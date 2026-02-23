# React.js 입문

## 1. React 프로젝트 기본 명령어

### 1.1 프로젝트 생성

```
npm create vite@latest
```

### 1.2 패키지 설치

```
npm install
```

### 1.3 실행

```
npm run dev
```

## 2. React 컴포넌트

### 2.1 함수 컴포넌트 - 기본

```
# App.jsx

function Header() {
  return (
    <header>
      <h1>header</h1>
    </header>
  );
}
```

cf. 화살표 함수 이용

```
const Header = () => {
  return (
    <header>
      <h1>header</h1>
    </header>
  );
};
```

클래스를 활용하여 컴포넌트를 제작할 수 도 있으나, 작성해야 할 코드 양이 증가.

따라서, 함수를 이용하여 컴포넌트 제작 (일반적, 대중적)

#### ⭐ 주의 사항

함수 컴포넌트의 첫글자는 반드시 대문자일 것!

소문자 -> 리액트에서는 내부적으로 함수를 컴포넌트로 인정 X

---

### 2.2 컴포넌트 출력하기

```
# main.jsx

import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <App />
);
```

현재 main.jsx에서 App 컴포넌트 출력.

따라서, Header 컴포넌트를 출력하기 위해서는 App 컴포넌트의 자식으로 등록 필요

```
# App.jsx
function App() {
  return (
    <>
      <Header />
      <h1>안녕 리액트!</h1>
    </>
  );
}

export default App;
```

App 컴포넌트 -> 부모 컴포넌트
Header 컴포넌트 -> 자식 컴포넌트

cf. 최상위 조상 -> Root 컴포넌트
(일반적으로 App 컴포넌트를 Root 컴포넌트로 지정)

#### 일반적으로 모듈화를 위해, 컴포넌트 별로 각각 파일을 나눠서 작성.

```
# src/componets/Header.jsx
const Header = () => {
  return (
    <header>
      <h1>header</h1>
    </header>
  );
};

export default Header;
```

```
# App.jsx
import Header from "./components/Header";
```

## 3. JSX로 UI 표현하기

### 3.1 자바스크립트 값을 html로 렌더링하기

```
# Main.jsx

const Main = () => {
  const number = 10;
  const obj = { a:1 };

  return (
    <main>
      <img></img>
      <h1>main</h1>
      <h2>{number % 2 === 0 ? "짝수" : "홀수"}</h2>
      {10}
      {number}
      {[1, 2, 3]}
      {obj.a}
    </main>
  );
};

export default Main;
```

해당 값을 중괄호 안에 작성하기.

중괄호 안에는, 숫자나 문자열 값으로 평가될 수 있는 식이라면 가능.

#### ⭐ JSX 주의 사항

1. 중괄호 내부에는 자바스크립트 표현식만 넣을 수 있다.
2. 숫자, 문자열, 배열 값만 렌더링 된다.
3. 모든 태그는 닫혀있어야 한다.
4. 최상위 태그는 반드시 하나여야만 한다.

---

### 3.2 DOM 요소에 스타일 설정하기

#### 1. 요소에 직접 style 설정하기

```
const Main = () => {
  const user = {
    name: "이다희",
    isLogin: false,
  };

  if (user.isLogin) {
    return (
      <div style={{ backgroundColor: "red", borderBottom: "5px solid blue" }}>
        로그아웃
      </div>
    );
  } else {
    return <div>로그인</div>;
  }
```

css에서 설정했던 것 처럼 '-' 를 사용하는 것이 아닌, Camel Case로 설정해준다.

#### 2. 별도의 CSS 파일 생성 후, style 적용하기.

```
# Main.css
.logout {
  background-color: red;
  border-bottom: 5px solid green;
}
```

```
# Main.jsx
import "./Main.css";
const Main = () => {
  const user = {
    name: "이다희",
    isLogin: true,
  };

  if (user.isLogin) {
    return <div className="logout">로그아웃</div>;
  } else {
    return <div>로그인</div>;
  }
```

## 4.Props로 데이터 전달하기

### 4.1 기본 props 구조

```
# App.jsx

import Button from "./components/Button";

function App() {
  return (
    <>
      <Button text={"메일"} color={"red"} />
      <Button text={"카페"} />
      <Button text={"블로그"} />
    </>
  );
}

```

자식 컴포넌트에 `text={메일}`과 같이 props를 전달해 주면 이 값들은 객체로 묶여, 자식 컴포넌트의 매개변수로 전달됨.

![alt text](image.png)
전달한 props의 값들은 프로퍼티로 하나씩 들어 있다.

---

#### 4.2 구조분해할당, 기본값 문법

```
# Button.jsx

const Button = ({ text, color = "black" }) => {
  return (
    <button style={{ color: color }}>
      {text} - {color.toUpperCase()}
    </button>
  );
};

export default Button;
```

props를 구조분해할당 문법으로 받아온다.
이후 구조분해할당 - 기본값 문법을 이용해 props의 기본값을 설정한다. `text, color = 'black'`

---

### 4.3 스프레드 연산자

```
function App() {
  const buttonProps = {
    text: "메일",
    color: "red",
    a: 1,
    b: 2,
    c: 3,
  };

  return (
    <>
      <Button {...buttonProps} />
      <Button text={"카페"} />
      <Button text={"블로그"} />
    </>
  );
}
```

특정 객체에 props로 전달해야 되는 값들이 보관되어 있는 경우, 스프레드 연산자를 활용하여 일괄적으로 전달한다.
`<Button {...buttonProps} />`

---

### 4.4 HTML 요소, React 컴포넌트 전달하기

```
# App.jsx

function App() {
  const buttonProps = {
    text: "메일",
    color: "red",
    a: 1,
    b: 2,
    c: 3,
  };

  return (
    <>
      <Button {...buttonProps} />
      <Button text={"카페"} />
      <Button text={"블로그"}>
        <div>자식 요소</div>
      </Button>
    </>
  );
}
```

```
# Button.jsx

const Button = ({ children, text, color = "black" }) => {
  return (
    <button style={{ color: color }}>
      {text} - {color.toUpperCase()}
      {children}
    </button>
  );
};

export default Button;
```

![alt text](image-1.png)

HTML 요소가 Button 컴포넌트에게 children이라는 이름의 props로 자동으로 전달된다.

이런식으로 props를 통해 일반적인 문자열이나 숫자 값뿐만 아니라 HTML 요소도 전달이 가능하다.

```
# App.jsx

function App() {
  const buttonProps = {
    text: "메일",
    color: "red",
    a: 1,
    b: 2,
    c: 3,
  };

  return (
    <>
      <Button {...buttonProps} />
      <Button text={"카페"} />
      <Button text={"블로그"}>
        <Header />
      </Button>
    </>
  );
}
```

![alt text](image-2.png)

컴포넌트도 props로 전달 가능

#### 정리

props는 일반적인 값뿐만 아니라 HTML 요소나 컴포넌트까지도 전달 가능하다.

자식 요소로 전달된 HTML 요소나 컴포넌트는 자식 컴포넌트에게 children이라는 이름의 props로 자동 전달 된다.

---

## 5. 이벤트 처리하기

### 5.1 Evnet Handling

- Event: 웹 내부에서 발생하는 사용자의 행동 ex) 버튼 클릭, 메세지 입력, 스크롤 등
- Handling: 다루다, 취급하다, 처리하다

Event Handling: 이벤트가 발생했을 때 그것을 처리하는 것
ex) 버튼 클릭시 경고창 노출

### 5.2 이벤트 핸들러

이벤트 핸들러: 클릭과 같은 이벤트들을 실질적으로 처리하는 함수
ex) onClick

```
# Button.jsx

const Button = ({ children, text, color = "black" }) => {
  const onClickButton = () => {
    console.log(text);
  };
  return (
    <button onClick={onClickButton} style={{ color: color }}>
      {text} - {color.toUpperCase()}
      {children}
    </button>
  );
};

export default Button;
```

#### ⭐주의사항

- 마치 콜백함수를 전달하듯이 함수의 이름만 이벤트 핸들러로 설정해준다.

---

### 5.3 이벤트 객체

호출된 이벤트 핸들러 함수의 매개 변수.

```
# Botton.jsx

const Button = ({ children, text, color = "black" }) => {
  // 이벤트 객체
  const onClickButton = (e) => {
    console.log(e);
    console.log(text);
  };
  return (
    <button onClick={onClickButton} style={{ color: color }}>
      {text} - {color.toUpperCase()}
      {children}
    </button>
  );
};

export default Button;

```

![alt text](image-3.png)

#### 합성 이벤트 (SyntheticBaseEvent)

- 모든 웹 브라우저의 이벤트 객체를 하나로 통일한 형태
- Cross Browsing Issue를 해결

cf. Cross Browsing Issue: 브라우저 별 스펙이 달라 발생하는 문제
