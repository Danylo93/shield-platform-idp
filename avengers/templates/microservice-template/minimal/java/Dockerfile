FROM eclipse-temurin:${{ values.runtimeVersion }}-jre-jammy
WORKDIR /app
ARG JAVA_JAR=target/app.jar
ENV JAVA_JAR=${JAVA_JAR}
EXPOSE 8080
ENTRYPOINT ["sh", "-c", "java -jar ${JAVA_JAR}"]
