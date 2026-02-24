## 6. State로 상태 관리하기

### 6.1 State란?

- 상태
- 현재 가지고 있는 형태나 모양을 정의
- 변화할 수 있는 동적인 값
- 리액트의 컴포넌트들은 모두 다 자신의 형태나 모양을 정의하는 state를 가질 수 있다.
- State는 컴포넌트의 현재 상태를 보관하는 변수.
- State의 값에 따라 렌더링 되는 UI가 결정된다.
- 하나의 컴포넌트에 여러 개의 state를 만드는 것도 가능

#### cf. 리 렌더(Re-Render), 리 렌더링(Re-Rendering)

- 컴포넌트 역할을 하고 있는 앱 함수를 다시 호출하고 새롭게 반환한 값을 다시 렌더링 한다.

### 6.2 useState

- 함수 컴포넌트에서 스테이트를 생성하기 위해서는 리액트 내장함수 useState 사용

```
# App.jsx

import "./App.css";
import { useState } from "react";

function App() {
  const [state, setState] = useState();
  console.log(state);
  return <></>;
}

export default App;

```

![alt text](image.png)

useState 함수는 두 개의 요소를 담은 배열을 반환.

배열의 첫 번째 요소는 새롭게 생성된 state의 값

배열의 두 번째 요소는 state의 값을 변경하는(상태르 변화시키는) 함수 - 상태 변화 함수

배열의 구조분해할당을 이용해서 대괄호를 먼저 적은 후, 첫 번째 요소의 값은 state 값, 두 번째 요소의 값은 상태 변화 함수를 받는 것이 일반적.

```
# App.jsx

import "./App.css";
import { useState } from "react";

function App() {
  const [count, setCount] = useState(0);
  const [light, setLight] = useState("OFF");

  return (
    <>
      <div>
        <h1>{light}</h1>
        <button
          onClick={() => {
            setLight(light === "ON" ? "OFF" : "ON");
          }}
        >
          {light === "ON" ? "끄기" : "켜기"}
        </button>
      </div>
      <div>
        <h1>{count}</h1>
        <button
          onClick={() => {
            setCount(count + 1);
          }}
        >
          +
        </button>
      </div>
    </>
  );
}

export default App;
```

## ![alt text](image-1.png)

## 7. State를 Props로 전달하기

state를 props를 이용해 자식 컴포넌트에 전달한다.

```
# App.jsx

import "./App.css";
import { useState } from "react";

const Bulb = ({ light }) => {
  return (
    <div>
      {light === "ON" ? (
        <h1 style={{ backgroundColor: "orange" }}>ON</h1>
      ) : (
        <h1 style={{ backgroundColor: "gray" }}>OFF</h1>
      )}
    </div>
  );
};

function App() {
  const [count, setCount] = useState(0);
  const [light, setLight] = useState("OFF");

  return (
    <>
      <div>
        <Bulb light={light} />
        <button
          onClick={() => {
            setLight(light === "ON" ? "OFF" : "ON");
          }}
        >
          {light === "ON" ? "끄기" : "켜기"}
        </button>
      </div>
      <div>
        <h1>{count}</h1>
        <button
          onClick={() => {
            setCount(count + 1);
          }}
        >
          +
        </button>
      </div>
    </>
  );
}

export default App;

```

리액트 컴포넌트는 자신이 갖고 있는 state가 변경되지 않더라도, 부모로부터 받는 props의 값이 변경되면 리렌더링 된다.

#### cf. 리액트 컴포넌트에서 리렌더링이 발생하는 세 가지 상황

1. 자신이 관리하는 state의 값이 변경될 때
2. 제공받는 props의 값이 변경될 때
3. 부모 컴포넌트가 리렌더링되면 자식 컴포넌트도 리렌더링 된다.

⭐ '+' 버튼을 눌러도 Bulb 컴포넌트가 계속 리렌더링 됨.<br>
-> 플러스 버튼을 누르면, 앱 컴포넌트의 countState 값이 변경됨.<br>
-> 1번 조건에 따라 자신이 가진 state의 값이 변경되어 앱 컴포넌트가 리렌더링 됨. <br>
-> Bulb 컴포넌트는 App 컴포넌트의 자식 컴포넌트이므로, 부모가 리렌더링 되면 자신도 리렌더링 됨.

=> 성능 저하 문제 발생 가능성

⭐ 이러한 경우를 방지하기 위해서는 두 개의 state를 하나의 컴포넌트에 몰아넣기보다는 다른 컴포넌트로 분리하기.

```
# App.jsx

import "./App.css";
import { useState } from "react";

const Bulb = () => {
  const [light, setLight] = useState("OFF");
  return (
    <div>
      {light === "ON" ? (
        <h1 style={{ backgroundColor: "orange" }}>ON</h1>
      ) : (
        <h1 style={{ backgroundColor: "gray" }}>OFF</h1>
      )}

      <button
        onClick={() => {
          setLight(light === "ON" ? "OFF" : "ON");
        }}
      >
        {light === "ON" ? "끄기" : "켜기"}
      </button>
    </div>
  );
};

const Counter = () => {
  const [count, setCount] = useState(0);
  return (
    <div>
      <h1>{count}</h1>
      <button
        onClick={() => {
          setCount(count + 1);
        }}
      >
        +
      </button>
    </div>
  );
};

function App() {
  return (
    <>
      <Bulb />
      <Counter />
    </>
  );
}

export default App;

```

counter 컴포넌트를 만든후, App 컴포넌트 내의 count와 관련된 모든 기능을 옮겨준다.

=> 불필요한 리렌더링 발생하지 않는다.

---

## 8. State로 사용자 입력 관리하기 1

```
# Register.jsx
import { useState } from "react";

// 간단한 회원가입 폼
// 1. 이름
// 2. 생년월일
// 3. 국적
// 4. 자기소개

const Register = () => {
  const [name, setName] = useState("이름");
  const [birth, setBirth] = useState("");
  const [country, setCountry] = useState("");
  const [bio, setBio] = useState("");

  const onChangeName = (e) => {
    setName(e.target.value);
  };

  const onChangeBirth = (e) => {
    setBirth(e.target.value);
  };

  const onChangeCountry = (e) => {
    setCountry(e.target.value);
  };

  const onChangeBio = (e) => {
    setBio(e.target.value);
  };

  return (
    <div>
      <div>
        <input value={name} onChange={onChangeName} placeholder={"이름"} />
      </div>

      <div>
        <input value={birth} onChange={onChangeBirth} type="date" />
      </div>

      <div>
        <select value={country} onChange={onChangeCountry}>
          <option value=""></option>
          <option value="KR">한국</option>
          <option value="US">미국</option>
          <option value="UK">영국</option>
        </select>
      </div>

      <div>
        <textarea value={bio} onChange={onChangeBio} />
      </div>
    </div>
  );
};

export default Register;
```

---

## 9. State로 사용자 입력 관리하기 2

```
# Register.jsx

import { useState } from "react";

// 간단한 회원가입 폼
// 1. 이름
// 2. 생년월일
// 3. 국적
// 4. 자기소개

const Register = () => {
  const [input, setInput] = useState({
    name: "",
    birth: "",
    country: "",
    bio: "",
  });

  const onChangeName = (e) => {
    setInput({
      ...input, // name 제외한 값들은 그대로 유지.
      name: e.target.value,
    });
  };

  const onChangeBirth = (e) => {
    setInput({
      ...input,
      birth: e.target.value,
    });
  };

  const onChangeCountry = (e) => {
    setInput({
      ...input,
      country: e.target.value,
    });
  };

  const onChangeBio = (e) => {
    setInput({
      ...input,
      bio: e.target.value,
    });
  };

  return (
    <div>
      <div>
        <input
          value={input.name}
          onChange={onChangeName}
          placeholder={"이름"}
        />
      </div>

      <div>
        <input value={input.birth} onChange={onChangeBirth} type="date" />
      </div>

      <div>
        <select value={input.country} onChange={onChangeCountry}>
          <option value=""></option>
          <option value="KR">한국</option>
          <option value="US">미국</option>
          <option value="UK">영국</option>
        </select>
      </div>

      <div>
        <textarea value={input.bio} onChange={onChangeBio} />
      </div>
    </div>
  );
};

export default Register;
```

여러 개의 비슷한 스테이트가 있을 때는 하나의 객체 값으로 묶어서 하나의 스테이트로 통합 관리한다.

---

```
# Register.jsx

import { useState } from "react";

// 간단한 회원가입 폼
// 1. 이름
// 2. 생년월일
// 3. 국적
// 4. 자기소개

const Register = () => {
  const [input, setInput] = useState({
    name: "",
    birth: "",
    country: "",
    bio: "",
  });

  const onChange = (e) => {
    setInput({
      ...input,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div>
      <div>
        <input
          name="name"
          value={input.name}
          onChange={onChange}
          placeholder={"이름"}
        />
      </div>

      <div>
        <input
          name="birth"
          value={input.birth}
          onChange={onChange}
          type="date"
        />
      </div>

      <div>
        <select name="country" value={input.country} onChange={onChange}>
          <option value=""></option>
          <option value="KR">한국</option>
          <option value="US">미국</option>
          <option value="UK">영국</option>
        </select>
      </div>

      <div>
        <textarea name="bio" value={input.bio} onChange={onChange} />
      </div>
    </div>
  );
};

export default Register;
```

여러 개의 비슷한 이벤트 핸들러들은 예시의 'onChange'와 같은 통합 이벤트 핸들러로 묶어줄 수 있다.

---

## 10. useRef로 컴포넌트의 변수 생성하기

### 10.1 useRef란?

- 새로운 Reference 객체를 생성하는 기능 <br>
  `const refObject = useRef()`
- 생성한 레퍼런스 객체는 컴포넌트 내부의 변수로써 일반적인 값들을 저장함
- useRef를 이용하면 컴포넌트가 렌더링하는 특정 DOM 요소에 접근할 수 있다. <br> => 해당 요소 조작 가능

#### ⭐ useRef vs useState

- useRef: 어떤 경우에도 리렌더링을 유발하지 않음
- useState: 값이 변경되면 컴포넌트 리렌더링

---

### 10.2 레퍼런스 객체 생성

```
# Register.jsx

import { useState, useRef } from "react";

// 간단한 회원가입 폼
// 1. 이름
// 2. 생년월일
// 3. 국적
// 4. 자기소개

const Register = () => {
  const [input, setInput] = useState({
    name: "",
    birth: "",
    country: "",
    bio: "",
  });

  const countRef = useRef();

  const onChange = (e) => {
    countRef.current++;
    setInput({
      ...input,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div>
      <div>
        <input
          name="name"
          value={input.name}
          onChange={onChange}
          placeholder={"이름"}
        />
      </div>

      <div>
        <input
          name="birth"
          value={input.birth}
          onChange={onChange}
          type="date"
        />
      </div>

      <div>
        <select name="country" value={input.country} onChange={onChange}>
          <option value=""></option>
          <option value="KR">한국</option>
          <option value="US">미국</option>
          <option value="UK">영국</option>
        </select>
      </div>

      <div>
        <textarea name="bio" value={input.bio} onChange={onChange} />
      </div>
    </div>
  );
};

export default Register;
```

---

### 10.3 DOM 조작

```
# Register.jsx

import { useState, useRef } from "react";

// 간단한 회원가입 폼
// 1. 이름
// 2. 생년월일
// 3. 국적
// 4. 자기소개

const Register = () => {
  const [input, setInput] = useState({
    name: "",
    birth: "",
    country: "",
    bio: "",
  });

  const countRef = useRef();
  const inputRef = useRef();

  const onChange = (e) => {
    countRef.current++;
    setInput({
      ...input,
      [e.target.name]: e.target.value,
    });
  };

  const onSubmit = () => {
    if (input.name === "") {
      // 이름을 입력하는 DOM 요소 포커스
      inputRef.current.focus();
    }
  };

  return (
    <div>
      <div>
        <input
          ref={inputRef}
          name="name"
          value={input.name}
          onChange={onChange}
          placeholder={"이름"}
        />
      </div>

      <div>
        <input
          name="birth"
          value={input.birth}
          onChange={onChange}
          type="date"
        />
      </div>

      <div>
        <select name="country" value={input.country} onChange={onChange}>
          <option value=""></option>
          <option value="KR">한국</option>
          <option value="US">미국</option>
          <option value="UK">영국</option>
        </select>
      </div>

      <div>
        <textarea name="bio" value={input.bio} onChange={onChange} />
      </div>

      <button onClick={onSubmit}>제출</button>
    </div>
  );
};

export default Register;
```

---

## 11. React Hooks

### 11.1 React Hoooks란?

- 클래스 컴포넌트의 기능을 함수 컴포넌트에서도 이용할 수 있도록 도와주는 메서드

![alt text](image-2.png)
![alt text](image-3.png)

- 리액트 Hooks에는 이름 앞에 use라는 접두사가 붙는다.
- 각각의 메서드는 Hook이라고 부른다.
- 리액트 Hook은 함수 컴포넌트 내부에서만 호출될 수 있다.
- 조건문, 반복문 내에서는 호출 불가
- 'use'라는 접두사를 이용해서 나만의 새로운 훅인 커스텀 훅을 제작 가능.

---

### 11.2 3가지 hook 관련 팁

#### 1. 함수 컴포넌트, 커스텀 훅 내부에서만 호출 가능

```
# HookExam.jsx

import { useState } from "react";

//3가지 hook 관련 팁
//1. 함수 컴포넌트, 커스텀 훅 내부에서만 호출 가능

const state = useState();

const HookExam = () => {
  return <div>hookexam</div>;
};

export default HookExam;
```

![alt text](image-4.png)

#### 2. 조건부로 호출될 수는 없다.

```
// 2. 조건부로 호출될 수는 없다.

const HookExam = () => {
  if (true) {
      const state = useState();
  }

  for(;;) {
    //
  }

  return <div>hookexam</div>;
};

export default HookExam;
```

조건부나 반복분 내부에서 hook을 호출하게 되면 서로 다른 hook들의 호출 순서가 엉망이 되어 버리는 현상이 발생해서 내부적인 오류가 발생할 수 있기 때문.

#### 3. 나만의 훅(Custom Hook) 직접 만들 수 있다.

```
function getInput() {
 const [input, setInput] = useState("");

 const onChange = (e) => {
   setInput(e.target.value);
 };

 return [input, onChange];
}
```

-> 오류 발생

```
function getInput() {
  const [input, setInput] = useState("");

  const onChange = (e) => {
    setInput(e.target.value);
  };

  return [input, onChange];
}
```

Custom Hook으로 변경하여 해결

```
# src/hooks/useInput.jsx

import { useState } from "react";

function useInput() {
  const [input, setInput] = useState("");

  const onChange = (e) => {
    setInput(e.target.value);
  };

  return [input, onChange];
}

export default useInput;

```

```
# src/components/HookExam.jsx

import useInput from "../hooks/useInput";

// 3가지 hook 관련 팁
// 1. 함수 컴포넌트, 커스텀 훅 내부에서만 호출 가능
// 2. 조건부로 호출될 수는 없다.
// 3. 나만의 훅(Custom Hook) 직접 만들 수 있다.

const HookExam = () => {
  const [input, onChange] = useInput();
  const [input2, onChange2] = useInput();

  return (
    <div>
      <input value={input} onChange={onChange} />
      <input value={input2} onChange={onChange2} />
    </div>
  );
};

export default HookExam;
```

커스텀 훅을 통해서 컴포넌트 내부에 반복되는 로직, 훅을 사용하는 로직을 분리할 수 있다.

#### cf. 커스텀 훅은 보통 컴포넌트랑 같은 파일에 두지 않고, src 디렉토리 아래에 Hooks라는 별도의 폴더를 만들어서 Hook의 이름을 보관한다.
