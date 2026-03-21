package com.ssafy.backend.global.config;

import java.util.concurrent.Executor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;

@Configuration // 스프링 설정 클래스
@EnableAsync // 기본적으로 메서드는 동기 실행 -> @Async를 붙이면 비동기 가능
public class AsyncConfig {

    @Bean("sttTaskExecutor") // bean 메서드 실행해서 컨테이너에 객체 등록
    public Executor sttTaskExecutor() {
        ThreadPoolTaskExecutor executor = new ThreadPoolTaskExecutor();
        executor.setCorePoolSize(2);
        executor.setMaxPoolSize(4);
        executor.setQueueCapacity(50);
        executor.setThreadNamePrefix("stt-async-");
        executor.initialize();
        return executor;
    }
}
