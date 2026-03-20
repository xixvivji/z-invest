# Runtime Stage
FROM eclipse-temurin:17-jre-alpine

WORKDIR /app
ENV TZ=Asia/Seoul

# build stage에서 생성된 jar 파일을 복사 (빌드 산출물은 Docker context 내 build/libs 폴더에 있음)
COPY build/libs/*.jar app.jar

EXPOSE 8080

ENTRYPOINT ["java", "-Duser.timezone=Asia/Seoul", "-jar", "-Dspring.profiles.active=prod", "app.jar"]
