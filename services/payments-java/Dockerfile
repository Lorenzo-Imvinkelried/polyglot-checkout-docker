FROM maven:3.9-eclipse-temurin-21

WORKDIR /app

COPY . .

RUN mvn package -DskipTests

ENV PORT=8080

EXPOSE 8080

CMD ["java", "-jar", "target/payments-service.jar"]