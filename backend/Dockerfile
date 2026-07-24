FROM maven:3.9.6-eclipse-temurin-21-alpine AS build
WORKDIR /app
COPY pom.xml .
RUN mvn dependency:go-offline -q
COPY src ./src
RUN mvn package -DskipTests -q

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
RUN addgroup -S parcelbox && adduser -S parcelbox -G parcelbox
COPY --from=build /app/target/*.jar app.jar
RUN mkdir -p logs && chown -R parcelbox:parcelbox /app
USER parcelbox
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "-Dspring.profiles.active=prod", "app.jar"]
HEALTHCHECK --interval=30s --timeout=5s --start-period=60s \
  CMD wget -q --spider http://localhost:8080/api/actuator/health || exit 1
