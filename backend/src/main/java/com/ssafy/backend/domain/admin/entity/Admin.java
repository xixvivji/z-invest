package com.ssafy.backend.domain.admin.entity;

// 📌 JPA 관련 어노테이션
import jakarta.persistence.*;

// 📌 Lombok (getter/setter 자동 생성)
import lombok.Getter;
import lombok.Setter;

// 📌 날짜/시간 처리
import java.time.LocalDateTime;

/**
 * 📌 Admin Entity 클래스
 * 👉 이 클래스는 DB의 "admin 테이블"과 1:1로 매핑됨
 */
@Entity // 👉 이 클래스는 DB 테이블이다!
@Getter // 👉 모든 필드의 getter 자동 생성
@Setter // 👉 모든 필드의 setter 자동 생성
public class Admin {

    /**
     * 📌 기본 키 (Primary Key)
     */
    @Id // 👉 PK 지정 (이 값으로 데이터를 구분)
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    // 👉 AUTO_INCREMENT (DB가 자동으로 숫자 증가)
    private Long id;

    /**
     * 📌 이메일 (로그인 ID 역할)
     */
    @Column(nullable = false, unique = true)
    // 👉 nullable = false : 필수값 (null 불가)
    // 👉 unique = true : 중복 불가 (같은 이메일 회원가입 방지)
    private String email;

    /**
     * 📌 비밀번호
     */
    @Column(nullable = false)
    // 👉 필수값 (회원가입 시 반드시 입력)
    private String password;

    /**
     * 📌 사용자 이름
     */
    @Column(nullable = false)
    private String name;

    /**
     * 📌 생성일 (회원가입 시간)
     */
    private LocalDateTime createdAt;

    /**
     * 📌 수정일 (정보 수정 시간)
     */
    private LocalDateTime updatedAt;

    /**
     * 📌 DB에 insert(저장) 되기 직전에 자동 실행
     * 👉 createdAt 값을 현재 시간으로 자동 세팅
     */
    @PrePersist
    public void prePersist() {
        this.createdAt = LocalDateTime.now();
    }

    /**
     * 📌 DB에 update(수정) 되기 직전에 자동 실행
     * 👉 updatedAt 값을 현재 시간으로 자동 세팅
     */
    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}